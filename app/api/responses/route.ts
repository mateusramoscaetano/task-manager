import { NextRequest, NextResponse } from "next/server";
import db from "../../../lib/database";
import { FormData } from "../../../lib/types";

export async function POST(request: NextRequest) {
  try {
    const data: FormData = await request.json();

    const stmt = db.prepare(`
      INSERT INTO form_responses (nome, setor, data, responses, observations)
      VALUES (?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      data.nome,
      data.setor,
      data.data,
      JSON.stringify(data.responses),
      JSON.stringify(data.observations)
    );

    return NextResponse.json({
      success: true,
      id: result.lastInsertRowid,
    });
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
    const stmt = db.prepare(`
      SELECT id, nome, setor, data, responses, observations, created_at
      FROM form_responses
      ORDER BY created_at DESC
    `);

    const responses = stmt.all().map((row: any) => ({
      id: row.id,
      nome: row.nome,
      setor: row.setor,
      data: row.data,
      responses: JSON.parse(row.responses),
      observations: JSON.parse(row.observations),
      created_at: row.created_at,
    }));

    return NextResponse.json({ success: true, data: responses });
  } catch (error) {
    console.error("Error fetching responses:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch responses" },
      { status: 500 }
    );
  }
}
