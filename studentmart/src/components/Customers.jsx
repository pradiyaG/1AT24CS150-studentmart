
import { useEffect, useMemo, useState } from "react";
import api from "../utils/api";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);

        const response = await api.get("/admin/customers");

        setCustomers(response.data.customers || []);
        setError("");

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load customers."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  // Search customers
  const filteredCustomers = useMemo(() => {
    const value = search.toLowerCase().trim();

    return customers.filter((customer) =>
      [
        customer.usn,
        customer.email,
        customer.phone,
        customer.address
      ].some((field) =>
        (field || "").toLowerCase().includes(value)
      )
    );
  }, [customers, search]);

  const formatDate = (date) => {
    if (!date) return "Never logged in";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
  };

  return (
    <div className="customers-page">

      {/* PAGE HEADER */}

      <div className="page-head">
        <div>
          <p className="eyebrow">ADMIN MANAGEMENT</p>

          <h1>Customers</h1>

          <p className="muted">
            View and manage registered StudentMart customers.
          </p>
        </div>

        <span className="role-pill">
          Admin
        </span>
      </div>

      {/* CUSTOMER STATISTICS */}

      <div className="stat-grid">

        <div className="card stat">
          <span className="muted">
            Total customers
          </span>

          <strong>
            {customers.length}
          </strong>
        </div>

        <div className="card stat">
          <span className="muted">
            Logged in before
          </span>

          <strong>
            {customers.filter((c) => c.lastLogin).length}
          </strong>
        </div>

        <div className="card stat">
          <span className="muted">
            Never logged in
          </span>

          <strong>
            {customers.filter((c) => !c.lastLogin).length}
          </strong>
        </div>

      </div>

      {/* CUSTOMER TABLE */}

      <div className="card customers-card">

        <div className="customers-toolbar">
          <div>
            <h2>All Customers</h2>

            <p className="muted small">
              Registered student accounts
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={() => window.location.reload()}
          >
            Refresh
          </button>
        </div>

        <div className="customer-search">
          <input
            type="text"
            placeholder="Search by USN, email, phone or address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="empty">
            <p>Loading customers...</p>
          </div>
        ) : error ? (
          <div className="alert error">
            {error}
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="empty">
            <h3>No customers found</h3>

            <p className="muted">
              Try another search or check registered accounts.
            </p>
          </div>
        ) : (
          <div className="customer-table-wrapper">

            <table className="customer-table">

              <thead>
                <tr>
                  <th>Customer</th>
                  <th>USN</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Registered</th>
                  <th>Last Login</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer._id}>

                    <td>
                      <div className="customer-identity">
                        <div className="customer-avatar">
                          {(customer.usn || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <strong>{customer.usn}</strong>
                      </div>
                    </td>

                    <td>{customer.usn}</td>

                    <td>{customer.email}</td>

                    <td>
                      {customer.phone || "Not provided"}
                    </td>

                    <td>
                      {customer.createdAt
                        ? new Date(
                            customer.createdAt
                          ).toLocaleDateString("en-IN")
                        : "Unavailable"}
                    </td>

                    <td>
                      {formatDate(customer.lastLogin)}
                    </td>

                    <td>
                      <button
                        className="customer-view-btn"
                        onClick={() =>
                          setSelectedCustomer(customer)
                        }
                      >
                        View
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

        {!loading && !error && (
          <p className="muted small customer-count">
            Showing {filteredCustomers.length} of {customers.length} customers
          </p>
        )}

      </div>

      {/* CUSTOMER DETAILS POPUP */}

      {selectedCustomer && (
        <div
          className="customer-modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="customer-modal card"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="customer-modal-head">
              <h2>Customer Details</h2>

              <button
                className="customer-close"
                onClick={() => setSelectedCustomer(null)}
              >
                ×
              </button>
            </div>

            <div className="customer-modal-profile">
              <div className="customer-avatar large">
                {selectedCustomer.usn
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <h3>{selectedCustomer.usn}</h3>

              <span className="pill ok">
                Student Account
              </span>
            </div>

            <div className="customer-details-list">

              <div>
                <span>Customer ID</span>
                <strong>{selectedCustomer._id}</strong>
              </div>

              <div>
                <span>USN</span>
                <strong>{selectedCustomer.usn}</strong>
              </div>

              <div>
                <span>Email</span>
                <strong>{selectedCustomer.email}</strong>
              </div>

              <div>
                <span>Phone</span>
                <strong>
                  {selectedCustomer.phone || "Not provided"}
                </strong>
              </div>

              <div>
                <span>Address</span>
                <strong>
                  {selectedCustomer.address || "Not provided"}
                </strong>
              </div>

              <div>
                <span>Registered on</span>
                <strong>
                  {formatDate(selectedCustomer.createdAt)}
                </strong>
              </div>

              <div>
                <span>Last login</span>
                <strong>
                  {formatDate(selectedCustomer.lastLogin)}
                </strong>
              </div>

            </div>

            <button
              className="btn-primary block"
              onClick={() => setSelectedCustomer(null)}
            >
              Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
