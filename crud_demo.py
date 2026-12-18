#!/usr/bin/env python3
"""
SQLite CRUD Operations Demo - Two Persons System
Demonstrates creating, reading, updating, and deleting records
"""

import sqlite3
from datetime import datetime


def setup_database():
    """Initialize database with proper schema"""
    conn = sqlite3.connect("people.db")
    cursor = conn.cursor()

    # Enable foreign keys as required
    cursor.execute("PRAGMA foreign_keys = ON;")

    schema = """
    CREATE TABLE IF NOT EXISTS people (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """
    cursor.execute(schema)
    conn.commit()
    return conn


def insert_person(cursor, name, email=None, phone=None):
    """Insert a new person into the database"""
    query = """
    INSERT INTO people (name, email, phone, created_at)
    VALUES (?, ?, ?, ?)
    """
    created_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute(query, (name, email, phone, created_at))
    return cursor.lastrowid


def get_person(cursor, person_id):
    """Retrieve a person by ID"""
    query = "SELECT * FROM people WHERE id = ?"
    cursor.execute(query, (person_id,))
    row = cursor.fetchone()
    if row:
        columns = [description[0] for description in cursor.description]
        return dict(zip(columns, row))
    return None


def update_person(cursor, person_id, **kwargs):
    """Update person details"""
    if not kwargs:
        return 0

    set_clause = ", ".join([f"{key} = ?" for key in kwargs.keys()])
    query = f"UPDATE people SET {set_clause} WHERE id = ?"
    params = list(kwargs.values()) + [person_id]
    cursor.execute(query, params)
    return cursor.rowcount


def delete_person(cursor, person_id):
    """Delete a person from the database"""
    query = "DELETE FROM people WHERE id = ?"
    cursor.execute(query, (person_id,))
    return cursor.rowcount


def main():
    print("=" * 60)
    print("SQLite CRUD Operations Demo")
    print("=" * 60)

    # Setup database
    conn = setup_database()
    cursor = conn.cursor()

    # INSERT: Create two persons
    print("\n1. INSERTING TWO PERSONS:")
    print("-" * 40)

    person1_id = insert_person(cursor, "Alice Johnson", "alice@example.com", "+1-555-0101")
    conn.commit()
    print(f"   Added: Alice Johnson (ID: {person1_id})")

    person2_id = insert_person(cursor, "Bob Smith", "bob.smith@example.org", "+1-555-0202")
    conn.commit()
    print(f"   Added: Bob Smith (ID: {person2_id})")

    # READ: Retrieve both persons
    print("\n2. READING ALL PERSONS:")
    print("-" * 40)

    cursor.execute("SELECT * FROM people ORDER BY id")
    all_people = cursor.fetchall()
    for row in all_people:
        print(f"   ID: {row[0]}, Name: {row[1]}, Email: {row[2]}, Phone: {row[3]}")

    # Get specific person
    alice = get_person(cursor, person1_id)
    print(f"\n   Retrieved Alice by ID: {alice}")

    bob = get_person(cursor, person2_id)
    print(f"   Retrieved Bob by ID: {bob}")

    # UPDATE: Modify a person's details
    print("\n3. UPDATING A PERSON:")
    print("-" * 40)

    updated_count = update_person(cursor, person1_id, email="alice.johnson@updated.com", phone="+1-555-0111")
    conn.commit()
    print(f"   Updated Alice's email and phone ({updated_count} row(s))")

    updated_alice = get_person(cursor, person1_id)
    print(f"   Alice's new details: {updated_alice}")

    # DELETE: Remove a person
    print("\n4. DELETING A PERSON:")
    print("-" * 40)

    delete_count = delete_person(cursor, person2_id)
    conn.commit()
    print(f"   Deleted Bob Smith ({delete_count} row(s))")

    print("\n5. FINAL STATE:")
    print("-" * 40)

    cursor.execute("SELECT * FROM people ORDER BY id")
    remaining = cursor.fetchall()
    print(f"   Remaining persons: {len(remaining)}")
    for row in remaining:
        print(f"   ID: {row[0]}, Name: {row[1]}, Email: {row[2]}")

    # Cleanup
    conn.close()
    print("\n" + "=" * 60)
    print("Demo completed successfully!")
    print("=" * 60)


if __name__ == "__main__":
    main()