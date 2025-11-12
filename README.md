# Telecom Graph Exploration - Neo4j Project

---

## 1. Data Choice

For this project, I selected the **Telecom User Communication Dataset** from Stanford SNAP.

**Dataset Link:** [Telecom Graph - Stanford SNAP](https://snap.stanford.edu/data/telecom-graph.html)

**Reason for Choosing:**
- Highly interconnected dataset ideal for graph modeling.
- Multiple types of relationships: `USE`, `LIVE`, `BUY`.
- Rich structure enables complex graph exploration.
- Large volume suitable for real-world graph database testing.

---

## 2. Process

### Dataset Preparation
- Downloaded the dataset from [SNAP Telecom Graph Dataset Page](https://snap.stanford.edu/data/telecom-graph.html).
- **Extract the downloaded files:**
  - Specifically use `node_user.txt`, `node_app.txt`, `node_cell.txt`, `node_package.txt` for nodes.
  - Use `edge_user_use_app.txt`, `edge_user_buy_package.txt`, `edge_user_live_cell.txt` for relationships.
- Place all extracted files under a folder named `telecom-graph` inside your project directory for easier path reference during loading.

### Data Ingestion Steps
1. **Load Nodes:**
    ```bash
    node data/load_node_user.js
    node data/load_node_cell.js
    node data/load_node_package.js
    node data/load_node_app.js
    ```
2. **Load Edges:**
    ```bash
    node data/load_edge_user_buy_package.js
    node data/load_edge_user_use_app.js
    node data/load_edge_user_live_cell.js
    ```
3. **Create Indexes for Faster Queries:**
    ```bash
    node data/create_indexes.js
    ```
4. **Verify Indexes (Optional):**
    ```bash
    node data/list_indexes.js
    ```

### Problems and Solutions
- Some corrupted IDs filtered during ingestion.
- Batch insertion used with size 1000 for efficiency.
- D3 simulation tuned for node spread.

---

## 3. Volume

| Metric | Cypher Query | Result |
|:---|:---|:---|
| Number of Nodes | `MATCH (x) RETURN count(x) AS NumNodes;` | **170,380** |
| Number of Relationships | `MATCH ()-[r]->() RETURN count(r) AS NumRelationships;` | **900,000** |

**Node Breakdown:**
- 100,000 Users
- 69,000 Cells
- 1,000 Apps
- 380 Packages

**Edge Breakdown:**
- 300,000 User ➔ BUY ➔ Package
- 300,000 User ➔ USE ➔ App
- 300,000 User ➔ LIVE ➔ Cell

---

## 4. Variety

### Main Queries and Their Significance

1. **Complete User Behavior Graph**
```cypher
MATCH (u:User)-[r1:USE]->(a:App),
      (u)-[r2:BUY]->(p:Package),
      (u)-[r3:LIVE]->(c:Cell)
RETURN u, r1, a, r2, p, r3, c
LIMIT 50;
```
**Shows:** How users interact across apps, packages, and cells.

2. **Most Connected User (Hub Node)**
```cypher
MATCH (u:User)-[r]->()
WITH u, COUNT(r) AS connections
ORDER BY connections DESC
LIMIT 1
```
**Shows:** Identifies the most active user in the network.

3. **Packages Bought and Apps Used**
```cypher
MATCH (p:Package)<-[r1:BUY]-(u:User)-[r2:USE]->(a:App)
RETURN p, r1, u, r2, a
LIMIT 50;
```
**Shows:** How package subscriptions correlate with app usage.

---

## 📸 Sample Graph Visualizations

### Full User Behavior Graph
![Full User Flow](public/assets/media/Landing_page_graphics.png)

### Most Connected User (Hub)
![Top Hub User](public/assets/media/Query2_output.png)

### Packages and Apps Graph
![Packages and Apps](public/assets/media/Query3_output.png)

---

## 5. Bells and Whistles

### Application Enhancements

- 🔹 **Saved Queries Dropdown** for easier exploration.
- 🔹 **Node Coloring by Type:**
  - User: Blue
  - App: Green
  - Cell: Orange
  - Package: Purple
- 🔹 **Inside Circle Labels** ("User", "App", "Pkg", "Cell").
- 🔹 **Outside ID Labels** for easy identification.
- 🔹 **Hover Tooltips** with ID information.
- 🔹 **Relationship Labels** with yellow background rectangles.
- 🔹 **Batch Loading Scripts** for efficient node and edge ingestion.
- 🔹 **Index Creation Scripts** for performance:
  - User: `user_id`
  - App: `app_id`
  - Cell: `cell_id`
  - Package: `package_id`
- 🔹 **Graph Layout Tuning** for clearer D3 visualization.

---

## 📚 Project Structure

```
/data/               # Batch loading scripts
/public/             # Frontend files (HTML, JS, CSS)
index.js             # Backend Express server
package.json         # Project dependencies
README.md            # Project documentation (this file)
```

---

## 🚀 How to Run

1. Install packages:
    ```bash
    npm install
    ```

2. Load Nodes and Edges (Refer Process Section)

3. Start server:
    ```bash
    node index.js
    ```



