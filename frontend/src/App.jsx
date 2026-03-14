import React, { useState, useEffect } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

const API_URL = 'http://localhost:5000/api/employees';

function App() {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ Name: '', Position: '', Salary: '' });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setEmployees(data);
    } catch {
      toast.error('Gagal mengambil data');
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.Name.trim() || !form.Position.trim() || form.Salary <= 0) {
      toast.error('Nama, posisi harus diisi, dan gaji > 0');
      return;
    }

    const payload = {
      Name: form.Name.trim(),
      Position: form.Position.trim(),
      Salary: parseFloat(form.Salary)
    };

    try {
      if (editingId) {
        // Edit
        const res = await fetch(`${API_URL}/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
        toast.success('Data diperbarui');
      } else {
        // Tambah
        const res = await fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error();
        toast.success('Data ditambahkan');
      }
      setForm({ Name: '', Position: '', Salary: '' });
      setEditingId(null);
      setShowForm(false);
      fetchEmployees();
    } catch {
      toast.error('Operasi gagal');
    }
  };

  const handleEdit = (emp) => {
    setForm(emp);
    setEditingId(emp.EmployeeID);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin hapus?')) return;
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      toast.success('Data dihapus');
      fetchEmployees();
    } catch {
      toast.error('Gagal menghapus');
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: 'auto', padding: '20px' }}>
      <h1>Manajemen Karyawan</h1>
      <button onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Tutup' : 'Tambah Karyawan'}
      </button>

      {showForm && (
        <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
          <input name="Name" placeholder="Nama" value={form.Name} onChange={handleChange} required />
          <input name="Position" placeholder="Posisi" value={form.Position} onChange={handleChange} required />
          <input name="Salary" type="number" placeholder="Gaji" value={form.Salary} onChange={handleChange} min="0.01" step="0.01" required />
          <button type="submit">{editingId ? 'Update' : 'Simpan'}</button>
          {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ Name: '', Position: '', Salary: '' }); }}>Batal</button>}
        </form>
      )}

      <table border="1" cellPadding="8" style={{ marginTop: '20px', width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr><th>ID</th><th>Nama</th><th>Posisi</th><th>Gaji</th><th>Aksi</th></tr>
        </thead>
        <tbody>
          {employees.map(emp => (
            <tr key={emp.EmployeeID}>
              <td>{emp.EmployeeID}</td>
              <td>{emp.Name}</td>
              <td>{emp.Position}</td>
              <td>{emp.Salary}</td>
              <td>
                <button onClick={() => handleEdit(emp)}>Edit</button>
                <button onClick={() => handleDelete(emp.EmployeeID)}>Hapus</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ToastContainer />
    </div>
  );
}

export default App;