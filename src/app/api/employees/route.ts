import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

// GET /api/employees - 获取所有员工
export async function GET() {
  const employees = await prisma.employee.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(employees);
}

// POST /api/employees - 创建员工
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { name, email, department, salary, joinDate } = body;

  if (!name || !email || !department || salary === undefined) {
    return NextResponse.json(
      { error: "缺少必填字段" },
      { status: 400 }
    );
  }

  const employee = await prisma.employee.create({
    data: {
      name,
      email,
      department,
      salary: Number(salary),
      joinDate: joinDate ? new Date(joinDate) : new Date(),
    },
  });

  return NextResponse.json(employee, { status: 201 });
}

// DELETE /api/employees - 删除员工（批量）
export async function DELETE(request: NextRequest) {
  const { ids } = await request.json();
  await prisma.employee.deleteMany({
    where: { id: { in: ids } },
  });
  return NextResponse.json({ success: true });
}
