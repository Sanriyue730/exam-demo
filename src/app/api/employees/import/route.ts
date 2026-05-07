import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

// POST /api/employees/import - 从 Excel 导入员工数据
export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file") as File;

  if (!file) {
    return NextResponse.json({ error: "请上传文件" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: "array" });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const jsonData = XLSX.utils.sheet_to_json<Record<string, string>>(worksheet);

  let imported = 0;
  let errors: string[] = [];

  for (const row of jsonData) {
    const name = row["姓名"] || row["name"];
    const email = row["邮箱"] || row["email"];
    const department = row["部门"] || row["department"];
    const salary = Number(row["薪资"] || row["salary"]);
    const joinDate = row["入职日期"] || row["joinDate"];

    if (!name || !email || !department || isNaN(salary)) {
      errors.push(`跳过无效行: ${JSON.stringify(row)}`);
      continue;
    }

    try {
      await prisma.employee.upsert({
        where: { email },
        update: { name, department, salary, joinDate: joinDate ? new Date(joinDate) : new Date() },
        create: { name, email, department, salary, joinDate: joinDate ? new Date(joinDate) : new Date() },
      });
      imported++;
    } catch (e) {
      errors.push(`导入失败 (${email}): ${e}`);
    }
  }

  return NextResponse.json({ imported, errors, total: jsonData.length });
}
