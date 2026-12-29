import hashlib
import hmac
import html
import json
import os
import re
import sqlite3
import time
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from decimal import Decimal, InvalidOperation

from flask import Flask, jsonify, request
from urllib.request import Request, urlopen


ROOT = os.path.dirname(os.path.abspath(__file__))


def load_local_environment():
    env_path = os.path.join(ROOT, ".env")
    if not os.path.isfile(env_path):
        return
    with open(env_path, encoding="utf-8") as env_file:
        for line in env_file:
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            value = value.strip()
            if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
                value = value[1:-1]
            os.environ.setdefault(key.strip(), value)


load_local_environment()
DATABASE_PATH = os.path.join(ROOT, "party-bookings.sqlite")
FRONTEND_URL = os.environ.get("APP_PUBLIC_URL", "http://localhost:5173").rstrip("/")
PAYHERE_MERCHANT_ID = os.environ.get("PAYHERE_MERCHANT_ID", "")
PAYHERE_MERCHANT_SECRET = os.environ.get("PAYHERE_MERCHANT_SECRET", "")
PAYHERE_NOTIFY_URL = os.environ.get("PAYHERE_NOTIFY_URL", "")
PAYHERE_SANDBOX = os.environ.get("PAYHERE_SANDBOX", "true").lower() == "true"
PAYHERE_PAYMENT_METHODS = {
    "VISA": "Visa",
    "MASTER": "Mastercard",
    "AMEX": "American Express",
    "FRIMI": "FriMi",
    "QPLUS": "QPlus",
}

app = Flask(__name__)

MYTICKET_REFRESH_SECONDS = 15 * 60
myticket_cache = {"expires": 0, "parties": None}

PARTIES = [
    (1, "BYE 2026", "The Grand Mountain Hotel Matale", "December 30, 2026", "6:00 PM", "Festival", 2500, "From Rs. 2,500", "https://assets.mytickets.lk/images/events/BYE%202026/Untitled%20Design%20(4).jpg-1795876540425.jpeg", "A New Year celebration featuring Falan Andrea, CENTIGRADZ and Senanayaka Weraliyadda.", "Falan Andrea, CENTIGRADZ, Senanayaka Weraliyadda", "https://mytickets.lk/events/bye-2026"),
    (2, "NYE Celebrations", "Betaz Hiriketiya", "December 31, 2026", "5:00 PM", "Beach", 4500, "From Rs. 4,500", "https://assets.mytickets.lk/images/events/NYE%20Celebrations/NYE%20(MyTickets.lk%201080%20x%201080).jpg-1796728490745.jpeg", "A coastal New Year celebration with live music and electronic sets at Hiriketiya.", "Harmonic Forest, K Logan, Rashen Kahaduwaarachchi", "https://mytickets.lk/events/nye-celebrations"),
    (3, "IBIZA - New Year's EVE", "IBIZA Mirissa", "December 31, 2026", "7:00 PM", "Beach", 2000, "From Rs. 2,000", "https://assets.mytickets.lk/images/events/IBIZA%20-%20New%20Year's%20EVE/WhatsApp%20Image%202026-12-24%20at%209.13.40%20AM-1798093977684.jpeg", "A beachside New Year Eve party at IBIZA Mirissa.", "Line-up announced by the venue", "https://mytickets.lk/events/ibiza-new-year-s-eve"),
    (4, "The Jungle New Year's Eve", "Secret Jungle", "December 31, 2026", "7:00 PM", "Festival", 18000, "Packages from Rs. 18,000", "https://assets.mytickets.lk/images/events/The%20Jungle%20New%20Year's%20Eve/Gemini_Generated_Image_6cbixl6cbixl6cbi-1793774753902.jfif", "A jungle New Year Eve party with general entry and private table packages.", "General and VIP packages; line-up on the booking page", "https://mytickets.lk/events/the-jungle-new-year-s-eve-ner3v"),
    (5, "Claw Nightclub Hiriketiya", "Claw Nightclub Hiriketiya", "December 31, 2026", "9:00 PM", "Club", 5000, "Phase One Rs. 5,000", "https://assets.mytickets.lk/images/events/Claw%20Nightclub%20Hiriketiya/620680af-0fcb-4bdd-a370-a1c9e92107d9-1798468550162.jpeg", "A Secret Jungle Crew nightclub night in Hiriketiya.", "Secret Jungle Crew", "https://mytickets.lk/events/claw-nightclub-hiriketiya"),
    (6, "Secret Jungle Party (January Lineup)", "Secret Jungle", "January 1, 2027", "7:00 PM", "Festival", 10000, "From Rs. 10,000", "/trails/5.jpg", "Weekly January Friday party lineup at Secret Jungle. Later January dates are shown on the official booking page.", "Friday nights: January 1, 8, 15, 22 and 29", "https://mytickets.lk/events/secret-jungle-party-january-lineup"),
]

TRIPS = {
    1: ("The Whispering Pines of Knuckles", "Knuckles Mountain Range, Matale", 48000),
    2: ("Azure Coves of Tangalle", "Tangalle, Southern Province", 32000),
    3: ("Gal Oya Wilderness", "Gal Oya National Park, Ampara", 56000),
    4: ("Mist Trails of Ella", "Ella, Badulla", 18000),
    5: ("Horton Plains Silence", "Horton Plains, Nuwara Eliya", 52000),
    6: ("Wilpattu Star Camp", "Wilpattu National Park, Puttalam", 36000),
    7: ("Southern Coast Footpaths", "Mirissa to Dikwella", 34000),
    8: ("Sinharaja Rainforest Canopy", "Sinharaja Forest Reserve, Rathnapura", 46000),
    9: ("Sacred Valley Footpaths", "Kandy and the Knuckles foothills", 30000),
    10: ("Madu River Backwaters", "Madu Ganga, Balapitiya", 16000),
    11: ("Adam's Peak Dawn Circuit", "Sri Pada, Ratnapura District", 68000),
    12: ("Hikkaduwa Reef Sanctuary", "Hikkaduwa, Southern Province", 38000),
}


@contextmanager
def db():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def initialize_database():
    with db() as connection:
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS parties (
                id INTEGER PRIMARY KEY, title TEXT NOT NULL, location TEXT NOT NULL,
                date TEXT NOT NULL, time TEXT NOT NULL, category TEXT NOT NULL,
                price INTEGER NOT NULL, price_label TEXT NOT NULL, image TEXT NOT NULL,
                description TEXT NOT NULL, line_up TEXT NOT NULL, ticket_url TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS party_bookings (
                id TEXT PRIMARY KEY, party_id INTEGER NOT NULL REFERENCES parties(id),
                customer_name TEXT NOT NULL, customer_email TEXT NOT NULL,
                quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 10),
                total_amount INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'pending',
                created_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS trip_bookings (
                id TEXT PRIMARY KEY, trip_id INTEGER NOT NULL, trip_title TEXT NOT NULL,
                customer_name TEXT NOT NULL, customer_email TEXT NOT NULL,
                phone TEXT NOT NULL, address TEXT NOT NULL, city TEXT NOT NULL,
                travel_date TEXT NOT NULL, travellers INTEGER NOT NULL,
                total_amount INTEGER NOT NULL, currency TEXT NOT NULL DEFAULT 'LKR',
                payment_status TEXT NOT NULL DEFAULT 'pending',
                payhere_payment_id TEXT, created_at TEXT NOT NULL
            );
            """
        )
        connection.executemany(
            """
            INSERT INTO parties VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                title=excluded.title, location=excluded.location, date=excluded.date,
                time=excluded.time, category=excluded.category, price=excluded.price,
                price_label=excluded.price_label, image=excluded.image,
                description=excluded.description, line_up=excluded.line_up,
                ticket_url=excluded.ticket_url
            """,
            PARTIES,
        )


def party_dict(row):
    return {
        "id": row["id"], "title": row["title"], "location": row["location"],
        "date": row["date"], "time": row["time"], "category": row["category"],
        "price": row["price"], "priceLabel": row["price_label"],
        "image": row["image"], "description": row["description"],
        "lineUp": row["line_up"], "ticketUrl": row["ticket_url"],
    }


def fetch_mytickets_party(party):
    ticket_url = party.get("ticket_url") or party["ticketUrl"]
    request = Request(ticket_url, headers={"User-Agent": "Mozilla/5.0"})
    with urlopen(request, timeout=12) as response:
        source = response.read().decode("utf-8", errors="replace")

    script_pattern = r"<script[^>]*>(.*?)</script>"
    event_data = None
    for script in re.findall(script_pattern, source, flags=re.I | re.S):
        try:
            data = json.loads(script)
        except (json.JSONDecodeError, TypeError):
            continue
        if isinstance(data, dict):
            data = [data]
        if isinstance(data, list):
            event_data = next(
                (item for item in data if isinstance(item, dict) and item.get("@type") == "Event"),
                None,
            )
            if event_data:
                break

    if event_data is None:
        raise ValueError("MyTickets event data was not found")

    location_data = event_data.get("location") or {}
    location = location_data.get("name") if isinstance(location_data, dict) else party["location"]
    if not location:
        location = party["location"]

    image = event_data.get("image")
    if isinstance(image, list):
        image = image[0] if image else party["image"]
    image = image or party["image"]

    performers = event_data.get("performer") or []
    line_up = ", ".join(
        performer.get("name")
        for performer in performers
        if isinstance(performer, dict) and performer.get("name")
    ) or party.get("line_up") or party["lineUp"]

    offers = event_data.get("offers") or {}
    price = offers.get("lowPrice") if isinstance(offers, dict) else None
    try:
        price = int(price)
    except (TypeError, ValueError):
        price = party["price"]

    date_text = party["date"]
    time_text = party["time"]
    start_date = event_data.get("startDate")
    if start_date:
        try:
            start = datetime.fromisoformat(start_date.replace("Z", "+00:00"))
            start = start.astimezone(timezone(timedelta(hours=5, minutes=30)))
            date_text = f"{start.strftime('%B')} {start.day}, {start.year}"
            time_text = start.strftime("%I:%M %p").lstrip("0")
        except ValueError:
            pass

    description = html.unescape(re.sub(r"\s+", " ", event_data.get("description") or ""))
    description = description.strip() or party["description"]
    title = html.unescape(event_data.get("name") or party["title"])

    return {
        "id": party["id"],
        "title": title,
        "location": html.unescape(location),
        "date": date_text,
        "time": time_text,
        "category": party["category"],
        "price": price,
        "priceLabel": f"From Rs. {price:,}",
        "image": image,
        "description": description,
        "lineUp": line_up,
        "ticketUrl": ticket_url,
    }


def payhere_is_configured():
    return bool(PAYHERE_MERCHANT_ID and PAYHERE_MERCHANT_SECRET and PAYHERE_NOTIFY_URL)


def md5_upper(value):
    return hashlib.md5(value.encode("utf-8")).hexdigest().upper()


@app.get("/api/health")
def health():
    return jsonify({"status": "ok"})


@app.get("/api/parties")
def list_parties():
    if request.args.get("refresh") == "1":
        myticket_cache["expires"] = 0
        myticket_cache["parties"] = None
    with db() as connection:
        rows = connection.execute("SELECT * FROM parties ORDER BY id").fetchall()
    fallback = [party_dict(row) for row in rows]

    now = time.time()
    if myticket_cache["parties"] is not None and now < myticket_cache["expires"]:
        return jsonify(myticket_cache["parties"])

    live_parties = []
    for party in fallback:
        try:
            live_party = fetch_mytickets_party(party)
            live_parties.append(live_party)
            with db() as connection:
                connection.execute(
                    """
                    UPDATE parties SET title=?, location=?, date=?, time=?, price=?,
                        price_label=?, image=?, description=?, line_up=?, ticket_url=?
                    WHERE id=?
                    """,
                    (
                        live_party["title"], live_party["location"], live_party["date"],
                        live_party["time"], live_party["price"], live_party["priceLabel"],
                        live_party["image"], live_party["description"], live_party["lineUp"],
                        live_party["ticketUrl"], live_party["id"],
                    ),
                )
        except Exception as exc:
            app.logger.warning("Could not refresh MyTickets party %s: %s", party["id"], exc)
            live_parties.append(party)

    myticket_cache["parties"] = live_parties
    myticket_cache["expires"] = now + MYTICKET_REFRESH_SECONDS
    return jsonify(live_parties)


@app.get("/api/parties/<int:party_id>")
def get_party(party_id):
    with db() as connection:
        row = connection.execute("SELECT * FROM parties WHERE id = ?", (party_id,)).fetchone()
    if row is None:
        return jsonify({"error": "Party not found"}), 404
    return jsonify(party_dict(row))


@app.post("/api/bookings")
def create_party_booking():
    data = request.get_json(silent=True) or {}
    try:
        party_id = int(data.get("partyId"))
        quantity = int(data.get("quantity", 1))
    except (TypeError, ValueError):
        return jsonify({"error": "Party ID and quantity must be numbers"}), 400
    name = data.get("customerName")
    email = data.get("customerEmail")
    if not isinstance(name, str) or not name.strip():
        return jsonify({"error": "Customer name is required"}), 400
    if not isinstance(email, str) or not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email.strip()):
        return jsonify({"error": "A valid email address is required"}), 400
    if not 1 <= quantity <= 10:
        return jsonify({"error": "Quantity must be between 1 and 10"}), 400
    with db() as connection:
        party = connection.execute("SELECT * FROM parties WHERE id = ?", (party_id,)).fetchone()
        if party is None:
            return jsonify({"error": "Party not found"}), 404
        booking_id = str(uuid.uuid4())
        total = party["price"] * quantity
        normalized_email = email.strip().lower()
        connection.execute(
            """
            INSERT INTO party_bookings
            (id, party_id, customer_name, customer_email, quantity, total_amount, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (booking_id, party_id, name.strip(), normalized_email, quantity, total, datetime.now(timezone.utc).isoformat()),
        )
    return jsonify({
        "id": booking_id, "party": party_dict(party), "customerName": name.strip(),
        "customerEmail": normalized_email, "quantity": quantity, "totalAmount": total,
        "status": "pending",
    }), 201


@app.get("/api/bookings/<booking_id>")
def get_party_booking(booking_id):
    with db() as connection:
        row = connection.execute(
            """
            SELECT b.*, p.title AS party_title FROM party_bookings b
            JOIN parties p ON p.id = b.party_id WHERE b.id = ?
            """,
            (booking_id,),
        ).fetchone()
    if row is None:
        return jsonify({"error": "Booking not found"}), 404
    return jsonify({
        "id": row["id"], "partyId": row["party_id"], "partyTitle": row["party_title"],
        "customerName": row["customer_name"], "customerEmail": row["customer_email"],
        "quantity": row["quantity"], "totalAmount": row["total_amount"],
        "status": row["status"], "createdAt": row["created_at"],
    })


@app.get("/api/payments/config")
def payment_config():
    return jsonify({
        "provider": "PayHere",
        "configured": payhere_is_configured(),
        "sandbox": PAYHERE_SANDBOX,
        "methods": [
            {"code": code, "name": name}
            for code, name in PAYHERE_PAYMENT_METHODS.items()
        ],
    })


@app.post("/api/trip-checkouts")
def create_trip_checkout():
    if not payhere_is_configured():
        return jsonify({"error": "PayHere is not configured. Set PAYHERE_MERCHANT_ID, PAYHERE_MERCHANT_SECRET, and PAYHERE_NOTIFY_URL on the backend."}), 503

    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "A JSON request body is required"}), 400
    try:
        trip_id = int(data.get("tripId"))
        travellers = int(data.get("travellers"))
    except (TypeError, ValueError):
        return jsonify({"error": "Select a valid trip and traveller count"}), 400
    payment_method = data.get("paymentMethod")
    if payment_method not in PAYHERE_PAYMENT_METHODS:
        return jsonify({"error": "Select a supported payment method"}), 400
    trip = TRIPS.get(trip_id)
    if trip is None:
        return jsonify({"error": "Trip not found"}), 404
    if not 1 <= travellers <= 10:
        return jsonify({"error": "Traveller count must be between 1 and 10"}), 400

    name = data.get("customerName")
    email = data.get("customerEmail")
    phone = data.get("phone")
    address = data.get("address")
    city = data.get("city")
    travel_date = data.get("travelDate")
    if not all(isinstance(value, str) and value.strip() for value in (name, email, phone, address, city, travel_date)):
        return jsonify({"error": "Complete all booking details"}), 400
    if not re.fullmatch(r"[^\s@]+@[^\s@]+\.[^\s@]+", email.strip()):
        return jsonify({"error": "Enter a valid email address"}), 400
    if not re.fullmatch(r"[+0-9][0-9\s()+-]{6,19}", phone.strip()):
        return jsonify({"error": "Enter a valid phone number"}), 400
    try:
        requested_date = datetime.strptime(travel_date, "%Y-%m-%d").date()
    except ValueError:
        return jsonify({"error": "Travel date must be a valid date"}), 400
    if requested_date < datetime.now(timezone.utc).date():
        return jsonify({"error": "Travel date cannot be in the past"}), 400

    title, location, per_person = trip
    total = per_person * travellers
    order_id = "HT" + uuid.uuid4().hex[:16].upper()
    amount = f"{total:.2f}"
    currency = "LKR"
    payment_hash = md5_upper(
        PAYHERE_MERCHANT_ID + order_id + amount + currency + md5_upper(PAYHERE_MERCHANT_SECRET)
    )
    with db() as connection:
        connection.execute(
            """
            INSERT INTO trip_bookings (
                id, trip_id, trip_title, customer_name, customer_email, phone,
                address, city, travel_date, travellers, total_amount, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                order_id, trip_id, title, name.strip(), email.strip().lower(),
                phone.strip(), address.strip(), city.strip(), travel_date,
                travellers, total, datetime.now(timezone.utc).isoformat(),
            ),
        )

    return jsonify({
        "orderId": order_id,
        "actionUrl": "https://sandbox.payhere.lk/pay/checkout" if PAYHERE_SANDBOX else "https://www.payhere.lk/pay/checkout",
        "paymentData": {
            "merchant_id": PAYHERE_MERCHANT_ID,
            "return_url": f"{FRONTEND_URL}/booking/confirmation?order_id={order_id}",
            "cancel_url": f"{FRONTEND_URL}/booking/{trip_id}?cancelled=1",
            "notify_url": PAYHERE_NOTIFY_URL,
            "first_name": name.strip().split()[0],
            "last_name": " ".join(name.strip().split()[1:]) or name.strip(),
            "email": email.strip().lower(),
            "phone": phone.strip(),
            "address": address.strip(),
            "city": city.strip(),
            "country": "Sri Lanka",
            "order_id": order_id,
            "items": title,
            "currency": currency,
            "amount": amount,
            "payment_method": payment_method,
            "custom_1": str(trip_id),
            "custom_2": str(travellers),
            "hash": payment_hash,
        },
        "amount": total,
        "currency": currency,
        "tripTitle": title,
        "location": location,
    }), 201


@app.post("/api/payhere/notify")
def payhere_notify():
    data = request.form
    required = ("merchant_id", "order_id", "payhere_amount", "payhere_currency", "status_code", "md5sig")
    if any(not data.get(key) for key in required):
        return "Missing payment notification fields", 400
    if not PAYHERE_MERCHANT_SECRET or data["merchant_id"] != PAYHERE_MERCHANT_ID:
        return "Invalid merchant", 400

    expected_signature = md5_upper(
        data["merchant_id"] + data["order_id"] + data["payhere_amount"]
        + data["payhere_currency"] + data["status_code"]
        + md5_upper(PAYHERE_MERCHANT_SECRET)
    )
    if not hmac.compare_digest(expected_signature, data["md5sig"].upper()):
        return "Invalid payment signature", 400

    try:
        notified_amount = Decimal(data["payhere_amount"])
    except InvalidOperation:
        return "Invalid payment amount", 400
    if data["payhere_currency"] != "LKR":
        return "Unexpected payment currency", 400

    status_codes = {"2": "paid", "0": "pending", "-1": "cancelled", "-2": "failed", "-3": "charged_back"}
    payment_status = status_codes.get(data["status_code"])
    if payment_status is None:
        return "Unknown payment status", 400
    with db() as connection:
        booking = connection.execute(
            "SELECT total_amount FROM trip_bookings WHERE id = ?", (data["order_id"],)
        ).fetchone()
        if booking is None:
            return "Unknown order", 404
        if notified_amount != Decimal(booking["total_amount"]).quantize(Decimal("0.00")):
            return "Payment amount does not match order", 400
        connection.execute(
            "UPDATE trip_bookings SET payment_status = ?, payhere_payment_id = ? WHERE id = ?",
            (payment_status, data.get("payment_id"), data["order_id"]),
        )
    return "OK", 200


@app.get("/api/trip-checkouts/<order_id>")
def get_trip_checkout(order_id):
    with db() as connection:
        row = connection.execute(
            "SELECT id, trip_title, travel_date, travellers, total_amount, currency, payment_status, created_at FROM trip_bookings WHERE id = ?",
            (order_id,),
        ).fetchone()
    if row is None:
        return jsonify({"error": "Booking not found"}), 404
    return jsonify({
        "orderId": row["id"], "tripTitle": row["trip_title"],
        "travelDate": row["travel_date"], "travellers": row["travellers"],
        "amount": row["total_amount"], "currency": row["currency"],
        "paymentStatus": row["payment_status"], "createdAt": row["created_at"],
    })


initialize_database()


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.environ.get("PORT", "5000")), debug=False)
