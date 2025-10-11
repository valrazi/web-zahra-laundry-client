// app/api/staff/route.js
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route"; // adjust path if needed
import dayjs from "dayjs";
import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
})

const getTotalPrice = (service, amountKg) => {
    const amountInt = Number(amountKg)
    let totalPrice = 0
    switch (service) {
        case 'cuci':
            totalPrice = amountInt * 5000
            break;
        case 'setrika':
            totalPrice = amountInt * 4000
            break;
        case 'express':
            totalPrice = amountInt * 8000
            break;
    }
    return totalPrice
}


// prefix map
const prefixMap = {
    cuci: "CS",
    setrika: "ST",
    express: "EX",
};

async function generateOrderId(pool, service) {
    const today = dayjs().format("YYYYMMDD");
    const prefix = prefixMap[service];
    const baseId = `${prefix}${today}`;

    const conn = await pool.getConnection(); // 👈 get dedicated connection

    try {
        await conn.beginTransaction();

        const [rows] = await conn.query(
            `SELECT order_id 
       FROM orders 
       WHERE order_services = ? 
         AND DATE(created_at) = CURDATE()
       ORDER BY order_id DESC 
       LIMIT 1 
       FOR UPDATE`,
            [service]
        );

        let nextNumber = 1;
        if (rows.length > 0) {
            const lastOrderId = rows[0].order_id; // e.g. ST20252209001
            const lastSeq = parseInt(lastOrderId.slice(-3), 10);
            nextNumber = lastSeq + 1;
        }

        const orderId = `${baseId}${String(nextNumber).padStart(3, "0")}`;

        await conn.commit();
        return orderId;
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release(); // 👈 always release connection back to pool
    }
}




export async function POST(req) {
    try {
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return Response.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const db = getDb();
        const form = await req.formData();

        const services = form.get("services");
        const weight = form.get("weight");
        const notes = form.get("notes") || "";

        const file = form.get("transferProof");
        if (!file) {
            return Response.json({ error: "No file uploaded" }, { status: 400 });
        }

        // get logged in user id
        const [users] = await db.query(
            "SELECT id FROM users WHERE username = ? LIMIT 1",
            [session.user.email]
        );
        if (users.length === 0) {
            return Response.json(
                { success: false, message: "User not found" },
                { status: 404 }
            );
        }
        const userId = users[0].id;

        // convert File -> Buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // upload to Cloudinary
        const uploadRes = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                { folder: "orders" },
                (error, result) => {
                    if (error) reject(error);
                    else resolve(result);
                }
            );
            stream.end(buffer);
        });

        // generate unique orderId
        const orderId = await generateOrderId(db, services);

        // calculate total price
        const totalPrice = getTotalPrice(services, weight);

        const pickupCode = Array.from({ length: 6 }, () =>
            Math.random().toString(36).charAt(2).toUpperCase()
        ).join('');


        // insert into orders
        await db.query(
            `INSERT INTO orders 
       (order_id, customer_id, order_services, transfer_proof, notes, total_price, total_weight_kg, pickup_code) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                orderId,
                userId,
                services,
                uploadRes.secure_url,
                notes,
                totalPrice,
                weight,
                pickupCode
            ]
        );

        return Response.json(
            {
                success: true,
                message: "Order created successfully",
                orderId,
                fileUrl: uploadRes.secure_url,
            },
            { status: 200 }
        );
    } catch (err) {
        console.error(err);
        return Response.json(
            { success: false, message: "Server error", error: err.message },
            { status: 500 }
        );
    }
}


export async function GET(req) {
    try {
        // get logged-in user
        const session = await getServerSession(authOptions);
        if (!session?.user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const db = getDb();


        const { searchParams } = new URL(req.url);
        console.log({ session });

        const [user] = await db.query(
            "SELECT id FROM users WHERE username = ? LIMIT 1",
            [session.user.email]
        )


        const [orders] = await db.query(
            `SELECT 
             orders.*,
            cust.name AS cust_name,
            cust.whatsapp_number AS cust_whatsapp_number
        FROM orders
        JOIN users AS cust 
            ON cust.id = orders.customer_id
        WHERE orders.customer_id = ?
        ORDER BY orders.created_at DESC;
`,
            [user[0].id]
        );


        return NextResponse.json({ success: true, orders });
    } catch (err) {
        console.error(err);
        return NextResponse.json(
            { success: false, message: "Server error", error: err.message },
            { status: 500 }
        );
    }
}
