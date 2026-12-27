#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <map>
#include <queue>
#include <string>
#include <vector>

int main(int argc, char** argv) {
    if (argc < 2) return 1;
    std::ifstream ifs(argv[1]);
    std::string s;
    std::getline(ifs, s);
    while (!s.empty() && (s.back() == '\r' || s.back() == '\n')) s.pop_back();
    if (s.empty()) return 2;
    size_t pos = 0;
    int n = 0;
    if ((unsigned char)s[0] == 126) {
        if ((unsigned char)s[1] == 126) return 3;
        n = (((int)(unsigned char)s[1] - 63) << 12) | (((int)(unsigned char)s[2] - 63) << 6) | ((int)(unsigned char)s[3] - 63);
        pos = 4;
    } else {
        n = (int)(unsigned char)s[0] - 63;
        pos = 1;
    }
    std::vector<std::vector<int>> adj(n);
    int m = 0;
    int bit_idx = 0, cur_val = 0;
    for (int j = 1; j < n; ++j) {
        for (int i = 0; i < j; ++i) {
            if (bit_idx == 0) {
                if (pos >= s.size()) { std::printf("FAIL_TRUNC\n"); return 4; }
                cur_val = (int)(unsigned char)s[pos++] - 63;
                bit_idx = 6;
            }
            bit_idx--;
            if ((cur_val >> bit_idx) & 1) {
                adj[i].push_back(j); adj[j].push_back(i); m++;
            }
        }
    }
    // Connected check + deg hist
    std::vector<int> vis(n, 0);
    std::queue<int> q; vis[0] = 1; q.push(0); int reach = 0;
    while (!q.empty()) {
        int u = q.front(); q.pop(); reach++;
        for (int w : adj[u]) if (!vis[w]) { vis[w] = 1; q.push(w); }
    }
    std::map<int, int> hist;
    for (int i = 0; i < n; ++i) hist[(int)adj[i].size()]++;

    // Exact all-pairs BFS shortest cycle + witness!
    int best = 1000000000, best_s = -1, best_u = -1, best_w = -1;
    std::vector<int> dist(n), par(n), qb(n);
    for (int s0 = 0; s0 < n; ++s0) {
        std::fill(dist.begin(), dist.end(), -1);
        std::fill(par.begin(), par.end(), -1);
        dist[s0] = 0; int qh = 0, qt = 0; qb[qt++] = s0;
        while (qh < qt) {
            int u = qb[qh++];
            if (2 * dist[u] + 1 >= best) break;
            for (int w : adj[u]) {
                if (dist[w] == -1) { dist[w] = dist[u] + 1; par[w] = u; qb[qt++] = w; }
                else if (par[u] != w) {
                    int cyc = dist[u] + dist[w] + 1;
                    if (cyc < best) { best = cyc; best_s = s0; best_u = u; best_w = w; }
                }
            }
        }
    }
    std::vector<int> cyc_nodes;
    if (best_s != -1) {
        std::fill(dist.begin(), dist.end(), -1); std::fill(par.begin(), par.end(), -1);
        dist[best_s] = 0; int qh = 0, qt = 0; qb[qt++] = best_s;
        while (qh < qt) {
            int u = qb[qh++];
            if (dist[u] * 2 >= best) break;
            for (int w : adj[u]) if (dist[w] == -1) { dist[w] = dist[u] + 1; par[w] = u; qb[qt++] = w; }
        }
        std::vector<int> p1, p2;
        for (int x = best_u; x != -1; x = par[x]) p1.push_back(x);
        for (int x = best_w; x != -1; x = par[x]) p2.push_back(x);
        std::reverse(p1.begin(), p1.end());
        for (int x : p1) cyc_nodes.push_back(x);
        for (int x : p2) if (x != best_s) cyc_nodes.push_back(x);
    }
    std::printf("OK_G6 n=%d m=%d conn=%d/%d girth=%d hist=", n, m, reach, n, best);
    for (auto [k, v] : hist) std::printf("%d:%d,", k, v);
    std::printf(" cyc_len=%zu cyc=", cyc_nodes.size());
    for (size_t i = 0; i < cyc_nodes.size(); ++i) std::printf("%s%d", i ? "-" : "", cyc_nodes[i]);
    std::printf("\n");
    return 0;
}
