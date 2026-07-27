import os
import re
from flask import Flask, render_template, jsonify, request

app = Flask(__name__)

# File paths using absolute path relative to this script
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RECORD_FILE = os.path.join(BASE_DIR, "record.txt")
RATE_FILE = os.path.join(BASE_DIR, "rate.txt")

# Regex to parse the record.txt file entries
RECORD_PATTERN = re.compile(
    r"Username\s*=\s*(.*?),\s*Password\s*=\s*(.*?),\s*Email\s*=\s*(.*?),\s*Phone number\s*=\s*(.*?),\s*agreement\s*=\s*(\d+)"
)

def read_records():
    if not os.path.exists(RECORD_FILE):
        return []
    records = []
    try:
        with open(RECORD_FILE, "r", encoding="utf-8") as f:
            for i, line in enumerate(f):
                line = line.strip()
                if not line:
                    continue
                match = RECORD_PATTERN.search(line)
                if match:
                    records.append({
                        "id": i,
                        "username": match.group(1),
                        "password": match.group(2),
                        "email": match.group(3),
                        "phone": match.group(4),
                        "agreement": int(match.group(5))
                    })
                else:
                    # Fallback for lines that don't match the regex perfectly
                    records.append({
                        "id": i,
                        "username": "Unknown",
                        "password": "***",
                        "email": "N/A",
                        "phone": "N/A",
                        "agreement": 0,
                        "raw": line
                    })
    except Exception as e:
        print(f"Error reading records: {e}")
    return records

def write_all_records(records_list):
    try:
        with open(RECORD_FILE, "w", encoding="utf-8") as f:
            for r in records_list:
                if "raw" in r:
                    f.write(f"{r['raw']}\n")
                else:
                    f.write(f"Username = {r['username']}, Password = {r['password']}, Email = {r['email']}, Phone number = {r['phone']}, agreement = {r['agreement']}\n")
        return True
    except Exception as e:
        print(f"Error writing records: {e}")
        return False

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/api/records", methods=["GET"])
def get_records():
    return jsonify(read_records())

@app.route("/api/records", methods=["POST"])
def add_record():
    data = request.json or {}
    first_name = data.get("first_name", "").strip()
    surname = data.get("surname", "").strip()
    password = data.get("password", "").strip()
    email = data.get("email", "").strip()
    phone = data.get("phone", "").strip()
    agreement = int(data.get("agreement", 0))

    if not first_name or not password or not email or not phone:
        return jsonify({"success": False, "message": "All fields except Surname are required."}), 400

    username = f"{first_name} {surname}".strip() if surname else first_name

    try:
        with open(RECORD_FILE, "a", encoding="utf-8") as f:
            f.write(f"Username = {username}, Password = {password}, Email = {email}, Phone number = {phone}, agreement = {agreement}\n")
        return jsonify({"success": True, "message": "Record successfully added."})
    except Exception as e:
        return jsonify({"success": False, "message": f"Error saving record: {str(e)}"}), 500

@app.route("/api/records/<int:record_id>", methods=["DELETE"])
def delete_record(record_id):
    records = read_records()
    if record_id < 0 or record_id >= len(records):
        return jsonify({"success": False, "message": "Record not found."}), 404
    
    records.pop(record_id)
    if write_all_records(records):
        return jsonify({"success": True, "message": "Record deleted successfully."})
    return jsonify({"success": False, "message": "Failed to update records database."}), 500

@app.route("/api/rate", methods=["POST"])
def submit_rating():
    data = request.json or {}
    rating = data.get("rating")
    if rating is None:
        return jsonify({"success": False, "message": "Rating value is required."}), 400
    
    try:
        with open(RATE_FILE, "a", encoding="utf-8") as f:
            f.write(f"Person rated = {rating}\n")
        return jsonify({"success": True, "message": f"Thank you for rating us {rating}!"})
    except Exception as e:
        return jsonify({"success": False, "message": f"Error saving rating: {str(e)}"}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
