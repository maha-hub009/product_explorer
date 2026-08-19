import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Search, X, Loader2, AlertTriangle, Star, ChevronLeft, ChevronRight } from "lucide-react";

const CATEGORIES = [
  { label: "All", value: "all" },
  { label: "Smartphones", value: "smartphones" },
  { label: "Laptops", value: "laptops" },
  { label: "Fragrances", value: "fragrances" },
  { label: "Groceries", value: "groceries" },
];

const PAGE_SIZE = 10;

export default function ProductExplorer() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | success | error
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);

  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailStatus, setDetailStatus] = useState("idle"); // idle | loading | error | success

  const fetchProducts = useCallback(() => {
    setStatus("loading");
    fetch("https://dummyjson.com/products?limit=0")
      .then((res) => {
        if (!res.ok) throw new Error("Network response was not ok");
        return res.json();
      })
      .then((data) => {
        setProducts(data.products || []);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    setPage(1);
  }, [search, category]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesSearch = p.title.toLowerCase().includes(search.trim().toLowerCase());
      const matchesCategory = category === "all" || p.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageSafe = Math.min(page, totalPages);
  const pageItems = filtered.slice((pageSafe - 1) * PAGE_SIZE, pageSafe * PAGE_SIZE);

  const openDetails = (id) => {
    setSelectedId(id);
    setDetail(null);
    setDetailStatus("loading");
    fetch(`https://dummyjson.com/products/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json();
      })
      .then((data) => {
        setDetail(data);
        setDetailStatus("success");
      })
      .catch(() => setDetailStatus("error"));
  };

  const closeDetails = () => {
    setSelectedId(null);
    setDetail(null);
    setDetailStatus("idle");
  };

  const pageNumbers = useMemo(() => {
    const nums = [];
    const windowSize = 3;
    let start = Math.max(1, pageSafe - 1);
    let end = Math.min(totalPages, start + windowSize - 1);
    start = Math.max(1, end - windowSize + 1);
    for (let i = start; i <= end; i++) nums.push(i);
    return nums;
  }, [pageSafe, totalPages]);

  return (
    <div style={styles.page}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .spin { animation: spin 0.9s linear infinite; }
        * { box-sizing: border-box; }
        .card:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(15,23,42,0.12); border-color: #cbd5e1; }
        .pagebtn:hover:not(:disabled) { background:#0f172a; color:#fff; border-color:#0f172a; }
        .catselect:focus, .searchbox:focus-within { outline: none; border-color:#0f172a; box-shadow: 0 0 0 3px rgba(15,23,42,0.08); }
        ::placeholder { color: #94a3b8; }
      `}</style>

      <header style={styles.header}>
        <div style={styles.brandRow}>
          <div style={styles.logoDot} />
          <h1 style={styles.title}>Product Explorer</h1>
        </div>
        <p style={styles.subtitle}>Browse, search and filter the catalog.</p>
      </header>

      <div style={styles.controls}>
        <div className="searchbox" style={styles.searchBox}>
          <Search size={17} color="#64748b" />
          <input
            style={styles.searchInput}
            placeholder="Search products by title…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button style={styles.clearBtn} onClick={() => setSearch("")} aria-label="Clear search">
              <X size={15} />
            </button>
          )}
        </div>

        <select
          className="catselect"
          style={styles.select}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <main style={styles.main}>
        {status === "loading" && (
          <div style={styles.centerState}>
            <Loader2 className="spin" size={26} color="#0f172a" />
            <p style={styles.centerText}>Loading products...</p>
          </div>
        )}

        {status === "error" && (
          <div style={styles.centerState}>
            <AlertTriangle size={26} color="#dc2626" />
            <p style={{ ...styles.centerText, color: "#dc2626" }}>Failed to load products.</p>
            <button style={styles.retryBtn} onClick={fetchProducts}>
              Try Again
            </button>
          </div>
        )}

        {status === "success" && filtered.length === 0 && (
          <div style={styles.centerState}>
            <p style={styles.centerText}>No products match your search.</p>
          </div>
        )}

        {status === "success" && filtered.length > 0 && (
          <>
            <p style={styles.resultCount}>
              {filtered.length} product{filtered.length !== 1 ? "s" : ""} found
            </p>
            <div style={styles.grid}>
              {pageItems.map((p) => (
                <button
                  key={p.id}
                  className="card"
                  style={styles.card}
                  onClick={() => openDetails(p.id)}
                >
                  <div style={styles.imageWrap}>
                    <img src={p.thumbnail} alt={p.title} style={styles.image} loading="lazy" />
                  </div>
                  <div style={styles.cardBody}>
                    <span style={styles.category}>{p.category}</span>
                    <h3 style={styles.cardTitle}>{p.title}</h3>
                    <div style={styles.cardFooter}>
                      <span style={styles.price}>${p.price}</span>
                      <span style={styles.rating}>
                        <Star size={13} fill="#f59e0b" color="#f59e0b" />
                        {p.rating}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div style={styles.pagination}>
              <button
                className="pagebtn"
                style={styles.pageBtn}
                disabled={pageSafe === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={15} /> Previous
              </button>

              {pageNumbers[0] > 1 && <span style={styles.ellipsis}>…</span>}
              {pageNumbers.map((n) => (
                <button
                  key={n}
                  className="pagebtn"
                  style={{
                    ...styles.pageNumBtn,
                    ...(n === pageSafe ? styles.pageNumActive : {}),
                  }}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              {pageNumbers[pageNumbers.length - 1] < totalPages && <span style={styles.ellipsis}>…</span>}

              <button
                className="pagebtn"
                style={styles.pageBtn}
                disabled={pageSafe === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          </>
        )}
      </main>

      {selectedId !== null && (
        <div style={styles.overlay} onClick={closeDetails}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button style={styles.modalClose} onClick={closeDetails} aria-label="Close">
              <X size={18} />
            </button>

            {detailStatus === "loading" && (
              <div style={styles.centerState}>
                <Loader2 className="spin" size={24} color="#0f172a" />
                <p style={styles.centerText}>Loading product...</p>
              </div>
            )}

            {detailStatus === "error" && (
              <div style={styles.centerState}>
                <AlertTriangle size={24} color="#dc2626" />
                <p style={{ ...styles.centerText, color: "#dc2626" }}>Failed to load product.</p>
                <button style={styles.retryBtn} onClick={() => openDetails(selectedId)}>
                  Try Again
                </button>
              </div>
            )}

            {detailStatus === "success" && detail && (
              <div style={styles.modalContent}>
                <div style={styles.modalImages}>
                  <img src={detail.thumbnail} alt={detail.title} style={styles.modalImage} />
                </div>
                <div style={styles.modalInfo}>
                  <span style={styles.category}>{detail.category}</span>
                  <h2 style={styles.modalTitle}>{detail.title}</h2>
                  <p style={styles.modalDesc}>{detail.description}</p>
                  <div style={styles.modalStatsRow}>
                    <div style={styles.statBlock}>
                      <span style={styles.statLabel}>Price</span>
                      <span style={styles.statValue}>${detail.price}</span>
                    </div>
                    <div style={styles.statBlock}>
                      <span style={styles.statLabel}>Rating</span>
                      <span style={styles.statValue}>
                        <Star size={14} fill="#f59e0b" color="#f59e0b" style={{ marginRight: 4 }} />
                        {detail.rating}
                      </span>
                    </div>
                    <div style={styles.statBlock}>
                      <span style={styles.statLabel}>Stock</span>
                      <span style={styles.statValue}>{detail.stock}</span>
                    </div>
                    <div style={styles.statBlock}>
                      <span style={styles.statLabel}>Brand</span>
                      <span style={styles.statValue}>{detail.brand || "—"}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f8fafc",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    color: "#0f172a",
    padding: "32px 20px 60px",
  },
  header: { maxWidth: 1080, margin: "0 auto 20px" },
  brandRow: { display: "flex", alignItems: "center", gap: 10 },
  logoDot: { width: 10, height: 10, borderRadius: "50%", background: "#0f172a" },
  title: { fontSize: 28, fontWeight: 800, letterSpacing: "-0.02em", margin: 0 },
  subtitle: { color: "#64748b", fontSize: 14, margin: "6px 0 0 20px" },
  controls: {
    maxWidth: 1080,
    margin: "0 auto 22px",
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
  },
  searchBox: {
    flex: "1 1 260px",
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: "10px 14px",
  },
  searchInput: {
    border: "none",
    outline: "none",
    flex: 1,
    fontSize: 14,
    background: "transparent",
    color: "#0f172a",
  },
  clearBtn: {
    border: "none",
    background: "none",
    cursor: "pointer",
    color: "#94a3b8",
    display: "flex",
  },
  select: {
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    padding: "10px 14px",
    fontSize: 14,
    background: "#fff",
    color: "#0f172a",
    cursor: "pointer",
    minWidth: 180,
  },
  main: { maxWidth: 1080, margin: "0 auto" },
  centerState: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: "70px 20px",
    textAlign: "center",
  },
  centerText: { fontSize: 15, color: "#334155", margin: 0 },
  retryBtn: {
    marginTop: 6,
    border: "none",
    background: "#0f172a",
    color: "#fff",
    padding: "9px 18px",
    borderRadius: 8,
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
  },
  resultCount: { fontSize: 13, color: "#64748b", margin: "0 0 14px" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
    gap: 16,
  },
  card: {
    textAlign: "left",
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
    padding: 0,
    cursor: "pointer",
    overflow: "hidden",
    transition: "transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease",
    display: "flex",
    flexDirection: "column",
  },
  imageWrap: {
    background: "#f1f5f9",
    height: 140,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  image: { maxHeight: "100%", maxWidth: "100%", objectFit: "contain" },
  cardBody: { padding: "12px 14px 14px", display: "flex", flexDirection: "column", gap: 6 },
  category: {
    fontSize: 10.5,
    fontWeight: 700,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: "#0ea5e9",
  },
  cardTitle: {
    fontSize: 14.5,
    fontWeight: 600,
    margin: 0,
    lineHeight: 1.3,
    minHeight: 38,
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  cardFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 },
  price: { fontSize: 16, fontWeight: 800 },
  rating: { fontSize: 13, display: "flex", alignItems: "center", gap: 3, color: "#475569" },
  pagination: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 30,
    flexWrap: "wrap",
  },
  pageBtn: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    border: "1px solid #e2e8f0",
    background: "#fff",
    color: "#0f172a",
    padding: "8px 14px",
    borderRadius: 8,
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  pageNumBtn: {
    border: "1px solid #e2e8f0",
    background: "#fff",
    color: "#0f172a",
    width: 34,
    height: 34,
    borderRadius: 8,
    fontSize: 13.5,
    fontWeight: 600,
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  pageNumActive: { background: "#0f172a", color: "#fff", borderColor: "#0f172a" },
  ellipsis: { color: "#94a3b8", padding: "0 4px" },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(15,23,42,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    zIndex: 50,
  },
  modal: {
    background: "#fff",
    borderRadius: 16,
    maxWidth: 640,
    width: "100%",
    maxHeight: "85vh",
    overflowY: "auto",
    position: "relative",
    padding: 24,
  },
  modalClose: {
    position: "absolute",
    top: 14,
    right: 14,
    border: "1px solid #e2e8f0",
    background: "#fff",
    borderRadius: 8,
    width: 32,
    height: 32,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  modalContent: { display: "flex", flexDirection: "column", gap: 18 },
  modalImages: {
    background: "#f1f5f9",
    borderRadius: 12,
    height: 220,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  modalImage: { maxHeight: "100%", maxWidth: "100%", objectFit: "contain" },
  modalInfo: { display: "flex", flexDirection: "column", gap: 8 },
  modalTitle: { fontSize: 21, fontWeight: 800, margin: 0 },
  modalDesc: { fontSize: 14, color: "#475569", lineHeight: 1.5, margin: "4px 0 8px" },
  modalStatsRow: { display: "flex", gap: 20, flexWrap: "wrap", marginTop: 4 },
  statBlock: { display: "flex", flexDirection: "column", gap: 3 },
  statLabel: { fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", color: "#94a3b8" },
  statValue: { fontSize: 15, fontWeight: 700, display: "flex", alignItems: "center" },
};