import {
  useEffect,
  useState
} from "react";

import { useSelector } from "react-redux";

import {
  getAssets,
  createAsset,
  updateAsset,
  deleteAsset
} from "../../services/assetService.js";

const initialForm = {
  name: "",
  serialNumber: "",
  category: "",
  location: "",
  status: "operational"
};

export default function AssetList() {

  const user = useSelector(
    state => state.auth.user
  );

  const admin = user?.role === "admin";

  const [assets, setAssets] = useState([]);

  const [form, setForm] = useState(initialForm);

  const [editing, setEditing] = useState(null);

  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");

  const loadAssets = async () => {

    try {

      const { data } = await getAssets();

      setAssets(data);

    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        err.message
      );
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      if (editing) {

        await updateAsset(editing, form);

        setMessage("Équipement modifié");

      } else {

        await createAsset(form);

        setMessage("Équipement ajouté");
      }

      setForm(initialForm);

      setEditing(null);

      await loadAssets();

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        err.message
      );
    }
  };

  const handleEdit = (asset) => {

    setEditing(asset._id);

    setForm({
      name: asset.name,
      serialNumber: asset.serialNumber,
      category: asset.category,
      location: asset.location,
      status: asset.status
    });
  };

  const handleDelete = async (id) => {

    if (!window.confirm("Supprimer cet équipement ?")) {
      return;
    }

    try {

      await deleteAsset(id);

      await loadAssets();

      setMessage("Équipement supprimé");

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        err.message
      );
    }
  };

  const filteredAssets = assets.filter(asset =>
    [
      asset.name,
      asset.serialNumber,
      asset.category,
      asset.location
    ].some(value =>
      value.toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <>

      <h1>Gestion du parc informatique</h1>

      <p>{message}</p>

      {admin && (

        <section>

          <h2>
            {editing
              ? "Modifier l'équipement"
              : "Ajouter un équipement"}
          </h2>

          <form onSubmit={handleSubmit}>

            <label>Nom de l'équipement</label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <label>Numéro de série</label>

            <input
              name="serialNumber"
              value={form.serialNumber}
              onChange={handleChange}
              required
            />

            <label>Catégorie</label>

            <input
              name="category"
              placeholder="Serveur, PC, routeur..."
              value={form.category}
              onChange={handleChange}
              required
            />

            <label>Localisation</label>

            <input
              name="location"
              value={form.location}
              onChange={handleChange}
              required
            />

            <label>État</label>

            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="operational">
                Opérationnel
              </option>

              <option value="maintenance">
                Maintenance
              </option>

              <option value="out_of_service">
                Hors service
              </option>
            </select>

            <button>
              {editing ? "Modifier" : "Ajouter"}
            </button>

            {editing && (

              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(initialForm);
                }}
              >
                Annuler
              </button>

            )}

          </form>

        </section>

      )}

      <section>

        <h2>Équipements ({filteredAssets.length})</h2>

        <input
          placeholder="Rechercher un équipement..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="table-wrapper">

          <table>

            <thead>
              <tr>
                <th>Nom</th>
                <th>N° Série</th>
                <th>Catégorie</th>
                <th>Localisation</th>
                <th>État</th>

                {admin && <th>Actions</th>}
              </tr>
            </thead>

            <tbody>
              {filteredAssets.map(asset => (

                <tr key={asset._id}>

                  <td>{asset.name}</td>
                  <td>{asset.serialNumber}</td>
                  <td>{asset.category}</td>
                  <td>{asset.location}</td>

                  <td>
                    <span className={`status ${asset.status}`}>
                      {asset.status}
                    </span>
                  </td>

                  {admin && (

                    <td className="actions">

                      <button
                        onClick={() => handleEdit(asset)}
                      >
                        Modifier
                      </button>

                      <button
                        className="danger"
                        onClick={() => handleDelete(asset._id)}
                      >
                        Supprimer
                      </button>

                    </td>

                  )}

                </tr>
              ))}
            </tbody>

          </table>

        </div>

      </section>

    </>
  );
}