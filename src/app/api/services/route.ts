import { NextResponse } from "next/server";

import { auth, db } from "@/app/lib/auth";

const SERVICE_CATEGORIES = [
  "venue",
  "photography",
  "catering",
  "decoration",
  "makeup",
] as const;

const MAX_TEXT_LENGTH = 2000;

export async function POST(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });

  if (!session?.user) {
    return NextResponse.json(
      { error: "You must be signed in to add a service." },
      { status: 401 },
    );
  }

  let body: Record<string, unknown>;

  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const serviceName = String(body.serviceName ?? "").trim();
  const category = String(body.category ?? "").trim();
  const description = String(body.description ?? "").trim();
  const location = String(body.location ?? "").trim();
  const image = String(body.image ?? "").trim();
  const price = Number(body.price);

  if (serviceName.length < 3 || serviceName.length > 120) {
    return NextResponse.json(
      { error: "Service name must be between 3 and 120 characters." },
      { status: 400 },
    );
  }

  if (!SERVICE_CATEGORIES.includes(category as (typeof SERVICE_CATEGORIES)[number])) {
    return NextResponse.json(
      { error: "Please choose a valid service category." },
      { status: 400 },
    );
  }

  if (description.length < 20 || description.length > MAX_TEXT_LENGTH) {
    return NextResponse.json(
      { error: "Description must be between 20 and 2000 characters." },
      { status: 400 },
    );
  }

  if (!Number.isFinite(price) || price <= 0) {
    return NextResponse.json(
      { error: "Please enter a valid price greater than 0." },
      { status: 400 },
    );
  }

  if (location.length < 2 || location.length > 200) {
    return NextResponse.json(
      { error: "Please enter a valid location." },
      { status: 400 },
    );
  }

  if (!/^https?:\/\//i.test(image)) {
    return NextResponse.json(
      { error: "Please upload a valid service image." },
      { status: 400 },
    );
  }

  try {
    const now = new Date();

    const result = await db.collection("services").insertOne({
      serviceName,
      category,
      description,
      price,
      location,
      image,
      // Never trust the client for these – derive from the session.
      vendorId: session.user.id,
      vendorName: session.user.name ?? "",
      vendorEmail: session.user.email ?? "",
      status: "Pending",
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      { id: result.insertedId.toString(), status: "Pending" },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: "Could not save the service. Please try again." },
      { status: 500 },
    );
  }
}
