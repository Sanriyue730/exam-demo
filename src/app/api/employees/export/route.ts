import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import * as XLSX from "xlsx";

// GET /api/employees/export - 导出员工数据为 Excel
export async function GET() {
  const employees = await prisma.employee.findMany({
    orderBy: { id: "asc" },
  });

  const data = employees.map((emp) => ({
    ID: emp.id,
    姓名: emp.name,
    邮箱: emp.email,
    部门: emp.department,
    薪资: emp.salary,
    入职日期: emp.joinDate.toISOString().split("T")[0],
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "员工列表");

  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="employees.xlsx"',
    },
  });
}
