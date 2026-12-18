from flask import Flask, jsonify, request, render_template, send_from_directory

app = Flask(__name__, static_folder="static", template_folder="templates")

# In-memory data store
items = [
    {"id": 1, "name": "Item 1", "desc": "First item"},
    {"id": 2, "name": "Item 2", "desc": "Second item"}
]

# ---------- Backend API ----------
@app.route("/api/items", methods=["GET"])
def get_items():
    return jsonify(items)

@app.route("/api/items", methods=["POST"])
def create_item():
    data = request.get_json()
    new_id = max(item["id"] for item in items) + 1 if items else 1
    new_item = {"id": new_id, "name": data["name"], "desc": data["desc"]}
    items.append(new_item)
    return jsonify(new_item), 201

@app.route("/api/items/<int:item_id>", methods=["PUT"])
def update_item(item_id):
    data = request.get_json()
    for item in items:
        if item["id"] == item_id:
            item["name"] = data.get("name", item["name"])
            item["desc"] = data.get("desc", item["desc"])
            return jsonify(item)
    return jsonify({"error": "Not found"}), 404

@app.route("/api/items/<int:item_id>", methods=["DELETE"])
def delete_item(item_id):
    global items
    items = [item for item in items if item["id"] != item_id]
    return jsonify({"result": "deleted"})


# ---------- Frontend ----------
@app.route("/")
def index():
    return render_template("index.html")

# Serve static files (if any)
@app.route("/static/<path:path>")
def send_static(path):
    return send_from_directory("static", path)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
