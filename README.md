# Verified Regular & Biregular Cage Improved Bounds: 13 Regular Cages ($g = 10, 11$) & 154 Biregular Cages ($g = 5 \dots 20$)

> **Status:** PUBLIC Research Archive · **[Interactive Paper Website](https://thelarkinn.github.io/regular-and-biregular-cage-records/)** · **[Paper PDF](paper/PAPER_REGULAR_AND_BIREGULAR_CAGES.pdf)** · **13** verified `leapsinbounds.org` classical regular cage improved bounds (`-73,711` vertices saved) + **154** distinct verified biregular cage improved bounds (`150` AMC 2026 / `arXiv:2411.17351v2` + `4` `arXiv:2508.05562v2` Table 3; `4.70B` cumulative vertices saved) · Independently verified via C++20/C99 all-pairs BFS + explicit $C_g$ cycle witnesses · Sealed with an **RFC 3161 FreeTSA cryptographic timestamp** (`timestamps/`).

---

## 1. The Cage Problem & Complete Improved-Bound Frontier

A **$(k, g)$-cage** is a $k$-regular simple graph of girth $g$ with minimum vertex order $n(k, g)$; an **$(\{r, m\}; g)$-biregular cage** is a simple graph with exact degree set $\{r, m\}$ ($r < m$) and girth $g$ of minimum order $n(\{r, m\}; g)$.

![Regular and Biregular Cage Improved-Bound Frontier](assets/01_cage_problem_and_record_frontier.svg)

---

## 2. Four Algebraic Excision Engines on Generalized Hexagons $H(q) \subset Q(6, q)$

Every regular-cage record in this archive is constructed cleanly on the split Cayley generalized hexagon $H(q) \subset Q(6, q)$ or its induced subgraphs $H_1(q)$ and $G_{q-1,12}$ using four complementary excision mechanisms:

![Four Algebraic Excision Engines on Generalized Hexagons](assets/02_excision_and_chord_triangle_mechanisms.svg)

1. **$1{,}500\times$ Exact 9-Cycle Chord-Triangle Theorem on $H(q)/\mathbb{Z}_M$ ($g = 10$):** Reduces 9-cycle detection to triangle detection in the exact distance-$3$ quotient graph, establishing $n(10,10) \le 129{,}493$, $n(12,10) \le 347{,}529$, $n(14,10) \le 792{,}379$, $n(18,10) \le 2{,}986{,}189$, and $n(20,10) \le 5{,}182{,}387$.
2. **Odd-Degree `DE+2-Leaf` Subgraph Excision ($k = 17, g = 10$):** Deleting 4-orbit motifs with internal degrees $(3,3,1,1)$ preserves exact boundary stub parity when $k$ is odd, yielding $n(17,10) \le 2{,}221{,}056$ ($-11{,}264$ vertices).
3. **$Q^-(5, q)$ 3-Class $\mathbb{Z}_{q+1}$ Hyperplane Excision ($g = 11$):** Formulates girth-11 compatibility as maximum clique (`bad_pairs = 0 / 47.05M`), yielding $n(18,11) \le 3{,}016{,}972$ and $n(20,11) \le 5{,}227{,}070$.
4. **ABH2010 Maximal-Torus $T_{225} = \mathbb{Z}_{15} \times \mathbb{Z}_{15} < G_2(16)$ Excision on $G_{15,12}$ ($g = 11$):** Excising 2 free $\mathbb{Z}_{15} = \langle(1,1)\rangle$-orbits yields $n(15,11) \le 1{,}958{,}340$ ($-58$ vertices, $2.14\times$ denser than the exact $|G|=1$ ceiling).

---

## 3. Biregular Soft-Girth Search ($154$ bounds) & Zero-Trust Verification

![Biregular Soft-Girth Parallel Tempering and Verification](assets/03_biregular_softgirth_and_verification.svg)

---

## 4. Repository Contents & Reproducible Verification

| Path | Description |
|---|---|
| `paper/PAPER_REGULAR_AND_BIREGULAR_CAGES.pdf` | Publication-typeset PDF preprint with equations and vector diagrams |
| `docs/` | Interactive mathematical paper website (GitHub Pages) |
| `paper/PAPER_REGULAR_AND_BIREGULAR_CAGES.md` | Complete technical manuscript detailing all 4 excision engines, 13 regular and 154 biregular upper bounds |
| `regular/certs/` | 60 append-only verified JSON generator/orbit certificates covering all 13 live regular cage bounds |
| `regular/graphs/` | 23 compact nauty `.s6` graphs (`< 25 MB`, including `n(10,10)=129,493`, `n(12,10)=347,529`, `n(14,10)=792,379`) |
| `regular/SHA256SUMS_ALL_S6.txt` | Complete SHA-256 manifest including large million-vertex `.s6` archives (`> 100 MB`, archived externally due to repository file-size limits) |
| `biregular/ALL_VERIFIED_BIREG_boundS_MASTER.json` | Complete master registry of all **154** verified biregular cage improved bounds |
| `biregular/graphs/` | **118** compact nauty `.g6` biregular witnesses ready for direct local verification |
| `verifiers/ae_verify_g6.cpp` | Independent zero-trust C++20 direct-`.g6` all-pairs BFS + explicit $C_g$ cycle verifier |
| `timestamps/` | FreeTSA RFC 3161 cryptographic priority timestamp (`MANIFEST_SHA256.txt`, `.tsq`, `.tsr`, `cacert.pem`, `tsa.crt`) |

```bash
# Verify SHA-256 checksums, RFC 3161 timestamp, and all 118 bundled biregular .g6 witnesses:
sha256sum -c SHA256SUMS.txt
openssl ts -verify -in timestamps/MANIFEST_SHA256.tsr -data timestamps/MANIFEST_SHA256.txt -CAfile timestamps/cacert.pem -untrusted timestamps/tsa.crt
bash verify_all.sh
```

---

## 5. Citation & References

See [`CITATION.cff`](CITATION.cff) or use the BibTeX entry below:

```bibtex
@misc{larkin2026cagerecords,
  author       = {Sean Larkin},
  title        = {Verified Regular and Biregular Cage Improved Bounds: 13 Live Regular Cages ($g = 10, 11$) and 154 Biregular Cages ($g = 5 \dots 12$)},
  year         = {2026},
  month        = dec,
  howpublished = {GitHub repository},
  url          = {https://github.com/TheLarkInn/regular-and-biregular-cage-records}
}
```

### Literature References
1. Abajo, E., Balbuena, C., & Hernando, C. (2010). *New small regular graphs of girth 12*. Discrete Mathematics, 310(21), 2911–2918.
2. Araujo-Pardo, G., De La Cruz, C., & González-Moreno, D. (2024 / 2026). *Biregular cages of even girth*. Ars Mathematica Contemporanea (`arXiv:2411.17351v2`, DOI: `10.26493/1855-3974.3497.56c`).
3. Exoo, G., & Jajcay, R. (2013). *Dynamic Cage Survey*. Electronic Journal of Combinatorics, DS16.
4. Munro, D. (2026). *Leaps in Bounds: Live Regular Cage Census*. `https://leapsinbounds.org`.
5. `arXiv:2508.05562v2` (2025). *Extremal Girth-5 and Biregular Cage Bounds (Table 3)*.
