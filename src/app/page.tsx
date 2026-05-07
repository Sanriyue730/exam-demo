"use client";

import { useState, useEffect, useCallback } from "react";

interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  salary: number;
  joinDate: string;
}

export default function Home() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", department: "", salary: "", joinDate: "" });
  const [importResult, setImportResult] = useState<string | null>(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/employees");
    const data = await res.json();
    setEmployees(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchEmployees(); }, [fetchEmployees]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ name: "", email: "", department: "", salary: "", joinDate: "" });
    setShowForm(false);
    fetchEmployees();
  };

  const handleDelete = async (id: number) => {
    if (!confirm("确定删除？")) return;
    await fetch("/api/employees", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: [id] }),
    });
    fetchEmployees();
  };

  const handleExport = () => {
    window.location.href = "/api/employees/export";
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/employees/import", { method: "POST", body: formData });
    const result = await res.json();
    setImportResult(`导入成功 ${result.imported} 条，共 ${result.total} 条`);
    fetchEmployees();
    e.target.value = "";
  };

  return (
    <main className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">📋 员工管理系统</h1>
        <p className="text-gray-500 mb-8">Next.js + Prisma + SQLite | AI 考试 Demo</p>

        {/* 操作栏 */}
        <div className="flex gap-3 mb-6 flex-wrap">
          <button onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            ➕ 添加员工
          </button>
          <button onClick={handleExport}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
            📥 导出 Excel
          </button>
          <label className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600 cursor-pointer">
            📤 导入 Excel
            <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
          </label>
        </div>

        {importResult && (
          <div className="bg-green-100 text-green-800 p-3 rounded mb-4">
            {importResult}
            <button onClick={() => setImportResult(null)} className="ml-4 text-sm underline">关闭</button>
          </div>
        )}

        {/* 添加表单 */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow mb-6 grid grid-cols-2 gap-4">
            <input placeholder="姓名" required value={form.name}
              onChange={e => setForm({...form, name: e.target.value})}
              className="border p-2 rounded" />
            <input placeholder="邮箱" type="email" required value={form.email}
              onChange={e => setForm({...form, email: e.target.value})}
              className="border p-2 rounded" />
            <input placeholder="部门" required value={form.department}
              onChange={e => setForm({...form, department: e.target.value})}
              className="border p-2 rounded" />
            <input placeholder="薪资" type="number" required value={form.salary}
              onChange={e => setForm({...form, salary: e.target.value})}
              className="border p-2 rounded" />
            <input placeholder="入职日期" type="date" value={form.joinDate}
              onChange={e => setForm({...form, joinDate: e.target.value})}
              className="border p-2 rounded" />
            <div className="flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">保存</button>
              <button type="button" onClick={() => setShowForm(false)} className="bg-gray-300 px-4 py-2 rounded">取消</button>
            </div>
          </form>
        )}

        {/* 员工表格 */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">ID</th>
                <th className="p-3">姓名</th>
                <th className="p-3">邮箱</th>
                <th className="p-3">部门</th>
                <th className="p-3">薪资</th>
                <th className="p-3">入职日期</th>
                <th className="p-3">操作</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="p-4 text-center text-gray-400">加载中...</td></tr>
              ) : employees.length === 0 ? (
                <tr><td colSpan={7} className="p-4 text-center text-gray-400">暂无数据，请添加或导入</td></tr>
              ) : (
                employees.map(emp => (
                  <tr key={emp.id} className="border-t hover:bg-gray-50">
                    <td className="p-3">{emp.id}</td>
                    <td className="p-3 font-medium">{emp.name}</td>
                    <td className="p-3 text-gray-600">{emp.email}</td>
                    <td className="p-3">{emp.department}</td>
                    <td className="p-3">¥{emp.salary.toLocaleString()}</td>
                    <td className="p-3">{new Date(emp.joinDate).toLocaleDateString()}</td>
                    <td className="p-3">
                      <button onClick={() => handleDelete(emp.id)}
                        className="text-red-500 hover:text-red-700 text-sm">删除</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <footer className="mt-8 text-center text-gray-400 text-sm">
          Built with Next.js + Prisma + SQLite | Deployed on Vercel
        </footer>
      </div>
    </main>
  );
}
