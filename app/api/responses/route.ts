import { NextRequest, NextResponse } from "next/server";
import { saveResponse, getResponses } from "../../../lib/database";
import { FormData } from "../../../lib/types";

export async function POST(request: NextRequest) {
  try {
    const data: FormData = await request.json();

    // Validate required fields
    if (!data.nome || !data.setor || !data.data) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Validation failed",
          details: ["Nome, setor e data são obrigatórios"]
        },
        { status: 400 }
      );
    }

    // Validate responses
    if (!data.responses || Object.keys(data.responses).length === 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Validation failed",
          details: ["Você deve classificar pelo menos uma funcionalidade"]
        },
        { status: 400 }
      );
    }

    const result = saveResponse(data);

    if (result.success) {
      return NextResponse.json({
        success: true,
        id: result.id,
      });
    } else {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error saving form response:", error);
    return NextResponse.json(
      { success: false, error: "Failed to save response" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const result = getResponses();

    if (result.success) {
      return NextResponse.json({ success: true, data: result.data });
    } else {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Error fetching responses:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch responses" },
      { status: 500 }
    );
  }
}
