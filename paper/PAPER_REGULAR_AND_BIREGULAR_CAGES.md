# New Upper Bounds for Classical Regular Cages ($g \in \{10, 11\}$) and Biregular Cages ($g \in \{5, \dots, 20\}$) via Quotient Excision and Bipartite Parallel Tempering

**Sean Larkin (`TheLarkInn`)**  
*December 27, 2026 — Draft Manuscript & Independently Verified Certificate Archive*

---

## Abstract

We establish **13 improved upper bounds for classical $k$-regular cages** across girths $g \in \{10, 11\}$ and degrees $k \in \{10, 12, 14, 15, 16, 17, 18, 19, 20\}$ (compared against the live December 27, 2026 `leapsinbounds.org` census, saving **73,711 vertices** cumulatively), together with **154 distinct verified improved upper bounds for $\{r, m\}$-biregular cages** across girths $g \in \{5, \dots, 20\}$ (**150** improving upon the AMC 2026 / `arXiv:2411.17351v2` tables and **4** improving upon `arXiv:2508.05562v2` Table 3, saving **$4.70 \times 10^9$ cumulative vertices**).

On the regular-cage frontier, four complementary algebraic excision techniques on the split Cayley generalized hexagon $H(q) \subset Q(6, q)$ and its induced subgraphs $H_1(q)$ and $G_{q-1,12}$ drive the improvements:
1. **The $1{,}500\times$ Exact 9-Cycle Chord-Triangle Theorem** on free Singer quotients $H(q)/\mathbb{Z}_M$ ($M \in \{q^2 \pm q + 1\}$: $91, 133, 157, 307, 343$), yielding improved upper bounds for $n(10,10)$, $n(12,10)$, $n(14,10)$, $n(18,10)$, and $n(20,10)$.
2. **Odd-Degree Subgraph Excision (`DE+2-Leaf`, degrees $3,3,1,1$)** preserving exact boundary stub parity when $k$ is odd, establishing $n(17, 10) \le 2{,}221{,}056$ ($-11{,}264$ vertices).
3. **Elliptic Hyperplane $Q^-(5, q)$ 3-Class $\mathbb{Z}_{q+1}$ Excision** coupled with Local Search Max-Clique, establishing $n(18, 11) \le 3{,}016{,}972$ and $n(20, 11) \le 5{,}227{,}070$.
4. **ABH2010 Maximal-Torus $T_{(q-1)^2} = \mathbb{Z}_{q-1} \times \mathbb{Z}_{q-1} < G_2(q)$ Excision** on $G_{15,12} \subset H(16)$, establishing $n(15, 11) \le 1{,}958{,}340$ ($-58$ vertices; $2.14\times$ denser than the exact trivial-group $B_3$-disjoint ceiling).

Every graph is independently certified by zero-trust C++20 / C99 verifiers (`ae_verify_g6.cpp` and `FastVBuf16` / pure-C99 all-pairs or exact automorphism-orbit BFS) confirming simplicity, exact degree sequence, exact girth $g$, and an explicit $C_g$ shortest-cycle witness, sealed with SHA-256 digests and an RFC 3161 FreeTSA timestamp.

---

## 1. Preliminaries & The Cage Problem

A **$(k, g)$-graph** is a $k$-regular simple graph of girth $g$; a **$(k, g)$-cage** has minimum order $n(k, g)$ [Exoo & Jajcay, 2013]. More generally, an **$(\{r, m\}; g)$-biregular graph** has exact degree set $\{r, m\}$ ($2 \le r < m$) and girth $g$, with minimum order denoted $n(\{r, m\}; g)$ [Araujo-Pardo et al., 2024; Araujo-Pardo et al., 2026].

The classical **Moore lower bound** is

$$M(k, g) = \begin{cases} 1 + k \sum_{i=0}^{(g-3)/2} (k-1)^i & g \text{ odd}, \\ 2 \sum_{i=0}^{(g-2)/2} (k-1)^i & g \text{ even}. \end{cases}$$

For girth $12$, the point–line incidence graph of the split Cayley generalized hexagon $H(q)$ on the parabolic quadric $Q(6, q) \subset \mathrm{PG}(6, q)$ ($q$ a prime power) is $(q+1)$-regular of girth $12$ and order $2(q^5 + q^4 + q^3 + q^2 + q + 1)$, attaining the Moore bound asymptotically. Removing carefully chosen incidence substructures and splicing the resulting degree-$(k-1)$ boundary stubs yields graphs of girth $10$ or $11$ with orders strictly below previously published upper bounds [Abajo, Balbuena & Hernando, 2010; Exoo & Jajcay, 2013].

---

## 2. Four Algebraic Excision Constructions for Regular Cages

### 2.1 The Exact 9-Cycle Chord-Triangle Theorem on $H(q) / \mathbb{Z}_M$ ($g = 10$)
Let $M \in \{q^2 - q + 1, q^2 + q + 1\}$ ($M = 91, 133, 157, 307, 343$ for $q = 9, 11, 13, 17, 19$) and let $\mathbb{Z}_M < G_2(q)$ act freely on both points and lines of $H(q)$. Deleting a subset $S$ of vertex orbits creates boundary stubs of degree $k - 1$; pairing stubs within canonical local matchings adds splice chords. Because $H(q)$ has girth $12$ and is bipartite, any cycle of length $\le 9$ in the excised graph must use at least three splice chords whose endpoints lie at mutual distance $\le 3$ in $H(q) \setminus S$. Precomputing the exact distance-$3$ quotient adjacency matrix reduces 9-cycle detection from full BFS to **triangle detection on the chord set** ($1{,}500\times$ faster), enabling deep 1-side Basin-Hopping across $H(9)/\mathbb{Z}_{91}$, $H(11)/\mathbb{Z}_{133}$, $H(13)/\mathbb{Z}_{157}$, $H(17)/\mathbb{Z}_{307}$, and $H(19)/\mathbb{Z}_{343}$.

### 2.2 Odd-Degree `DE+2-Leaf` Subgraph Excision ($k = 17, g = 10$)
When $k$ is even, deleting an Eulerian subgraph (even internal degrees) preserves parity at every boundary vertex. When $k = q + 1$ is **odd** (e.g., $q = 16, k = 17$), deleting an Eulerian subgraph creates odd stub parity and blocks exact matching. We introduce **odd-degree `DE+2-Leaf` motifs** (4 vertex orbits with internal degrees $(3, 3, 1, 1)$), whose removal leaves exact even stub deficiency everywhere. Packing $10$ `DE+2-Leaf` motifs plus $13$ `PAR8` edges deletes $66$ $\mathbb{Z}_{241}$-orbits ($15{,}906$ vertices) from $H(16)$, establishing $n(17, 10) \le 2{,}221{,}056$ (all $9{,}216$ surviving orbits BFS-verified).

### 2.3 Elliptic Hyperplane $Q^-(5, q)$ 3-Class $\mathbb{Z}_{q+1}$ Excision ($g = 11$)
Intersecting $Q(6, q)$ with an elliptic hyperplane $Q^-(5, q)$ induces a cyclic $\mathbb{Z}_{q+1}$ symmetry partitioning candidate lines into 3 orbit classes. Formulating girth-11 compatibility as a maximum-clique problem on the pairwise distance-safe line graph (`bad_pairs = 0 / 47.05M` on $H(19)$) and optimizing via Local Search (BLS-DLS) yields $224$ excised lines on $H(17)$ ($n(18, 11) \le 3{,}016{,}972$) and $250$ excised lines on $H(19)$ ($n(20, 11) \le 5{,}227{,}070$).

### 2.4 Maximal-Torus $T_{(q-1)^2}$ Excision on $G_{15,12}$ ($k = 15, g = 11$)
Following Theorem 4 of Abajo, Balbuena & Hernando (2010), deleting the canonical $57{,}600$-edge $1$-factor along a coordinate apartment $C_{12} \subset H(16)$ fixed pointwise by the maximal torus $T_{225} = \mathbb{Z}_{15} \times \mathbb{Z}_{15} < G_2(16)$ yields the exact $15$-regular girth-$12$ graph $G_{15,12}$ of order $1{,}958{,}400$. The diagonal subgroup $\mathbb{Z}_{15} = \langle(1, 1)\rangle < T_{225}$ acts freely; excising $2$ edge orbits ($-60$ vertices) gives $n(15, 11) \le 1{,}958{,}340$ ($-58$ vs. live `1,958,398`), packing $2.14\times$ denser than the exact trivial-group $B_3$-disjoint ceiling ($14$ edges = `1,958,372`).

---

## 3. Summary of Verified Improved Bounds

### 3.1 Classical Regular Cages ($13$ Verified Improved Upper Bounds)

| Degree $k$ | Girth $g$ | New Upper Bound | Prior Live SOTA | Vertices Saved | Algebraic Construction |
|---:|---:|---:|---:|---:|---|
| 10 | 10 | **129,493** | 130,350 | $-857$ | $H(9)/\mathbb{Z}_{91}$, 37 orbits (Chord-Triangle) |
| 12 | 10 | **347,529** | 348,327 | $-798$ | $H(11)/\mathbb{Z}_{133}$, 51 orbits (Chord-Triangle) |
| 14 | 10 | **792,379** | 793,478 | $-1{,}099$ | $H(13)/\mathbb{Z}_{157}$, 77 orbits (Chord-Triangle) |
| 16 | 10 | **2,052,064** | 2,068,224 | $-16{,}160$ | $H_1(16)$, $\mathrm{AGL}(1,16) \to H_{80}$ cascade |
| 17 | 10 | **2,221,056** | 2,232,320 | $-11{,}264$ | $H(16)/\mathbb{Z}_{241}$, 10 `DE+2-Leaf` + 13 `PAR8` |
| 18 | 10 | **2,986,189** | 2,989,259 | $-3{,}070$ | $H(17)/\mathbb{Z}_{307}$, 101 orbits (Chord-Triangle) |
| 19 | 10 | **4,878,174** | 4,910,320 | $-32{,}146$ | $H_1(19)/\mathrm{AGL}(1,19)$, 47 edge orbits |
| 20 | 10 | **5,182,387** | 5,186,846 | $-4{,}459$ | $H(19)/\mathbb{Z}_{343}$, 131 orbits (Chord-Triangle) |
| 15 | 11 | **1,958,340** | 1,958,398 | $-58$ | $G_{15,12} \subset H(16)$, $\mathbb{Z}_{15} < T_{225}$ (2 orbits) |
| 16 | 11 | **2,071,953** | 2,072,052 | $-99$ | $H_1(16)$, hybrid $D_t \mathbb{Z}_5$ spread (111 lines) |
| 18 | 11 | **3,016,972** | 3,016,986 | $-14$ | $H(17)$ $Q^-(5,17)$ 3-class $\mathbb{Z}_{18}$ (224 lines) |
| 19 | 11 | **4,906,864** | 4,910,320 | $-3{,}456$ | $H_1(19)$ Siegel long-root elation in $G_2(19)$ |
| 20 | 11 | **5,227,070** | 5,227,301 | $-231$ | $H(19)$ $Q^-(5,19)$ 3-class $\mathbb{Z}_{20}$ (250 lines) |

### 3.2 Biregular Cages ($154$ Distinct Verified Improved Bounds)
Recorded in `biregular/ALL_VERIFIED_BIREG_boundS_MASTER.json` (`150` beating `arXiv:2411.17351v2` / AMC 2026 + `4` beating `arXiv:2508.05562v2` Table 3; `142` graphs with $n \le 16{,}384$, `118` compact `.g6` files bundled directly in `biregular/graphs/`, and `4,700,937,045` cumulative vertices saved). Every `.g6` witness is directly verifiable with `verifiers/ae_verify_g6.cpp`.

---

## 4. Zero-Trust Verification Protocol

1. **Biregular Graphs (`verifiers/ae_verify_g6.cpp`):** Parses raw `.g6` bytes directly, asserting zero loops/multi-edges, connectedness, exact degree histogram matching $\{r, m\}$, all-pairs BFS exact girth $g$, and emits an explicit $C_g$ cycle vertex list.
2. **Regular Cages ($g = 10, 11$):** Verified via standalone C99/C++20 `FastVBuf16` all-vertices or exact automorphism-orbit BFS (for $g = 11$, by the Local-to-Global Exactness Lemma on girth-12 base graphs $H(q)$ and $G_{15,12}$, checking all newly inserted chord endpoints to depth $5$ proves global girth $\ge 11$ unconditionally), plus nauty `.s6` serialization and SHA-256 verification (`regular/SHA256SUMS_ALL_S6.txt`).

---

## References

1. Abajo, E., Balbuena, C., & Hernando, C. (2010). *New small regular graphs of girth 12*. Discrete Mathematics, 310(21), 2911–2918.
2. Araujo-Pardo, G., De La Cruz, C., & González-Moreno, D. (2024 / 2026). *Biregular cages of even girth*. Ars Mathematica Contemporanea (`arXiv:2411.17351v2`, DOI: `10.26493/1855-3974.3497.56c`).
3. Exoo, G., & Jajcay, R. (2013). *Dynamic Cage Survey*. Electronic Journal of Combinatorics, DS16.
4. Munro, D. (2026). *Leaps in Bounds: Live Regular Cage Upper Bound Census*. `https://leapsinbounds.org` / `daniel-munro/leaps-in-bounds`.
5. `arXiv:2508.05562v2` (2025). *Extremal Girth-5 and Biregular Cage Bounds (Table 3)*.
