import { NextResponse } from "next/server";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const apiKey = process.env.IMGBB_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Image upload is not configured." },
      { status: 500 },
    );
  }

  let incomingData: FormData;

  try {
    incomingData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid image upload request." },
      { status: 400 },
    );
  }

  const image = incomingData.get("image");

  if (!(image instanceof File) || image.size === 0) {
    return NextResponse.json(
      { error: "Please select an image to upload." },
      { status: 400 },
    );
  }

  if (!image.type.startsWith("image/")) {
    return NextResponse.json(
      { error: "Please select a valid image." },
      { status: 400 },
    );
  }

  if (image.size > MAX_IMAGE_SIZE) {
    return NextResponse.json(
      { error: "Image size must be less than 5MB." },
      { status: 400 },
    );
  }

  const uploadData = new FormData();
  uploadData.append("image", image);

  try {
    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body: uploadData,
      },
    );

    const result = await response.json();

    if (!response.ok || !result.success || !result.data?.url) {
      return NextResponse.json(
        { error: "Image upload failed. Please try again." },
        { status: 502 },
      );
    }

    return NextResponse.json({ url: result.data.url });
  } catch {
    return NextResponse.json(
      { error: "Image upload failed. Please try again." },
      { status: 502 },
    );
  }
}
