import {
  useEffect,
  useState
} from "react";

import api from "../services/api.js";

export default function Users() {

  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");

  const loadUsers = async () => {
    try {
      const { data } = await api.get("/users");
      setUsers(data);

    } catch (err) {
      setMessage(
        err.response?.data?.message || err.message
      );
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateRole = async (id, role) => {
    try {
      await api.patch(`/users/${id}`, { role });
      await loadUsers();

    } catch (err) {
      setMessage(err.response?.data?.message);
    }
  };

  const removeUser = async (id) => {
    if (!window.confirm("Supprimer cet utilisateur ?")) {
      return;
    }

    try {
      await api.delete(`/users/${id}`);
      await loadUsers();

    } catch (err) {
      setMessage(err.response?.data?.message);
    }
  };

  return (
    <section>
      <h1>Utilisateurs</h1>

      <p>{message}</p>

      <table>

        <thead>
          <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>

          {users.map(user => (

            <tr key={user._id}>

              <td>{user.name}</td>
              <td>{user.email}</td>

              <td>
                <select
                  value={user.role}
                  onChange={e =>
                    updateRole(
                      user._id,
                      e.target.value
                    )
                  }
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </td>

              <td>
                <button
                  className="danger"
                  onClick={() => removeUser(user._id)}
                >
                  Supprimer
                </button>
              </td>

            </tr>
          ))}

        </tbody>

      </table>
    </section>
  );
}