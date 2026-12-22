"use client";

import { useEffect, type ReactNode } from "react";
import { repos, site } from "@/lib/site";
import { startScrollEngine } from "@/lib/scroll-engine";

// Deterministic transit light curve for the TRANSIT panel.
const lightCurve = (() => {
  let d = "M6 64";
  for (let i = 0; i <= 89; i++) {
    const x = 6 + i * 5;
    const w = Math.abs(i - 45);
    let y = 64;
    if (w < 9) y = 64 + (w < 5 ? 52 : 52 * (1 - (w - 5) / 4));
    const n = Math.sin(i * 12.9898) * 43758.5453;
    y += (n - Math.floor(n) - 0.5) * 7;
    d += ` L${x} ${y.toFixed(1)}`;
  }
  return d;
})();
const FLAKY = [7, 15, 16, 23, 31, 36];

const vulnhoundLines: [string, string?][] = [
  ["vulnhound init acme"],
  ["vulnhound scope-check www.acme.com evil.com -P acme"],
  ["vulnhound scan -s recon,crawl -P acme  ", "# subfinder→dnsx→naabu→httpx, katana, gau"],
  ["vulnhound scan -s vuln -P acme        ", "# nuclei, testssl"],
  ["vulnhound scan --allow-intrusive -P acme  ", "# ffuf, nikto, dalfox, sqlmap, zap"],
  ["vulnhound mobile acme.apk --seed-web -P acme"],
  ["vulnhound enrich --threat-intel -P acme  ", "# OWASP + CVSS + EPSS/KEV"],
  ["vulnhound report -f md,html,pdf,sarif -o acme/report -P acme"],
  ["vulnhound monitor --interval 1d --notify -P acme"],
];

const pushreachLines: [string, string?][] = [
  ["scripts/collect.sh owner/repo cfg/"],
  ["pushreach scan . --config cfg/ --format md"],
  ["pushreach scan . --config cfg/ --fail-on high  ", "# CI gate"],
  ["pushreach leakscan job.log --secrets values.json"],
  ["pushreach leakscan job.log  ", "# blind mode"],
];

function RepoLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="repo" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}

const RAIL = ["00", "01", "02", "03", "04", "05", "06"];
const RAIL_TARGETS = ["#s-hero", "#s-about", "#s-ai", "#s-sec", "#s-conv", "#s-pap", "#s-contact"];

export default function Portfolio() {
  useEffect(() => startScrollEngine(), []);

  return (
    <>
      <aside className="rail">
        <a className="name" href="#s-hero">ABDULLAH</a>
        <nav className="idx" id="idx" aria-label="Sections">
          {RAIL.map((n, i) => (
            <a key={n} href={RAIL_TARGETS[i]}>{n}</a>
          ))}
        </nav>
        <div className="clock" id="clock">--:--:-- IST</div>
        <div className="prog" id="prog" />
      </aside>

      <main>
        {/* 00 — hero */}
        <section id="s-hero" data-h="180">
          <div className="stage" id="hero">
            <div className="frame">
              <div className="meta top mono"><span>Portfolio — 2026</span><span>Chennai, IN</span></div>
              <h1 className="heroText display" id="heroText">
                <span className="ln"><span>Hi, I&apos;m</span></span>
                <span className="ln"><span><em>{site.name}.</em></span></span>
              </h1>
              <div className="rule" id="heroRule" />
              <p className="intro" id="intro">
                I build AI systems and the security tooling around them. On one side that&apos;s retrieval
                pipelines, LLM agents and computer vision on small devices; on the other it&apos;s recon
                pipelines, web app pentests and guardrails for agents that call tools.
              </p>
              <div className="meta bottom mono" id="heroBottom">
                <a href={site.github} target="_blank" rel="noopener noreferrer">{site.githubLabel}</a>
                <span id="cue">Scroll ↓</span>
              </div>
            </div>
          </div>
        </section>

        {/* 01 — about */}
        <section id="s-about" data-h="230">
          <div className="stage" id="about">
            <div className="frame">
              <div className="sechead mono" id="abTop">01 — About</div>
              <p className="abpara" id="abPara">
                B.Tech CSE at VIT Chennai, class of 2028. I learn by building things end to end and entering
                hackathons with them, <span>then writing up the ones that hold up as papers.</span>
              </p>
              <div className="cols">
                <div className="col"><div className="n mono">AI systems</div><h3>Retrieval &amp; agents</h3><p>GraphRAG on TigerGraph, vector search with FAISS, LLM agents, and computer vision that runs on an ESP32.</p></div>
                <div className="col"><div className="n mono">Offensive security</div><h3>Recon &amp; pentesting</h3><p>Scanning pipelines, manual web app testing against the OWASP Top 10, and CTFs on OverTheWire.</p></div>
                <div className="col"><div className="n mono">Where they meet</div><h3>Agent security</h3><p>Catching hijacked agents, replaying sessions to prove the cause, and only shipping fixes someone signed.</p></div>
              </div>
              <div className="tools mono" id="tools">
                <span className="lab">Toolbox</span>
                {["Python", "FastAPI", "Next.js", "React Native", "TigerGraph", "Neo4j", "FAISS", "Gemini", "Burp Suite", "Kali", "nuclei", "Docker", "AWS"].map((t) => (
                  <span className="t" key={t}>{t}</span>
                ))}
              </div>
              <p className="now" id="now"><span className="mono">Currently</span><span>Shipping VulnHound and PushReach, presenting CloudEval-64 at IConSCEPT 2026, and working through OverTheWire Bandit.</span></p>
            </div>
          </div>
        </section>

        {/* 02 — things I've built */}
        <section id="s-ai" data-h="700">
          <div className="stage" id="ai">
            <div className="frame">
              <div className="sechead mono" id="aiHead">02 — Things I&apos;ve built</div>
              <div className="track" id="track">
                <article className="panel">
                  <div className="row mono"><span>Retrieval benchmark</span><span>Live on Streamlit</span></div>
                  <div className="shot"><img src="/images/graphrag.jpg" alt="GraphRAG-Sports dashboard" /></div>
                  <h3 className="display"><RepoLink href={repos.graphrag}>GraphRAG-Sports</RepoLink></h3>
                  <p>LLM-only vs vector RAG vs GraphRAG on TigerGraph. On the IPL set GraphRAG answered 64% correctly with 137 context tokens; vector RAG needed 2,541 for 50%.</p>
                  <div className="foot"><span className="mono" style={{ color: "var(--muted)" }}>TigerGraph · FAISS · Gemini 2.5</span><span className="pill mono">209K entities</span></div>
                </article>
                <article className="panel">
                  <div className="row mono"><span>Dev tooling</span><span>pytest</span></div>
                  <svg width="456" height="170" viewBox="0 0 456 170" fill="none" stroke="currentColor" strokeWidth={1.5} fontFamily="var(--mono-f)" fontSize={11}>
                    <text x="2" y="20" stroke="none" fill="currentColor" opacity=".55">test_checkout · 40 runs</text>
                    {Array.from({ length: 40 }, (_, i) => {
                      const f = FLAKY.includes(i);
                      return <rect key={i} x={2 + i * 11.3} y={34} width={8} height={52} stroke="none" style={{ fill: f ? "var(--accent)" : "currentColor" }} opacity={f ? 1 : 0.18} />;
                    })}
                    <text x="2" y="106" stroke="none" fill="currentColor" opacity=".55">6 / 40 failed · isolate: order · time · parallel · state</text>
                    <rect x="2" y="138" width="250" height="24" style={{ stroke: "var(--accent)" }} />
                    <text x="12" y="154" stroke="none" style={{ fill: "var(--accent)" }}>ROOT CAUSE: shared state</text>
                  </svg>
                  <h3 className="display"><RepoLink href={repos.heisentest}>Heisentest</RepoLink></h3>
                  <p>Finds flaky Python tests and pins each one to a cause (ordering, time, parallelism, leaked state) by rerunning it under controlled conditions.</p>
                  <div className="foot"><span className="mono" style={{ color: "var(--muted)" }}>pytest · xdist · freezegun</span><span className="pill mono">Python 3.12</span></div>
                </article>
                <article className="panel">
                  <div className="row mono"><span>CV on a microcontroller</span><span>Edge AI</span></div>
                  <svg width="456" height="170" viewBox="0 0 456 170" fill="none" stroke="currentColor" strokeWidth={1.5} fontFamily="var(--mono-f)" fontSize={11}>
                    <rect x="2" y="60" width="80" height="50" /><text x="26" y="89" stroke="none" fill="currentColor">CAM</text>
                    <rect x="122" y="60" width="90" height="50" /><text x="144" y="89" stroke="none" fill="currentColor">ESP32</text>
                    <rect x="252" y="60" width="80" height="50" style={{ stroke: "var(--accent)" }} /><text x="278" y="89" stroke="none" style={{ fill: "var(--accent)" }}>CNN</text>
                    <rect x="372" y="60" width="80" height="50" /><text x="390" y="89" stroke="none" fill="currentColor">ALERT</text>
                    <path d="M82 85H120M212 85H250M332 85H370" />
                  </svg>
                  <h3 className="display">Plant Vision Rover</h3>
                  <p>A computer-vision pipeline that runs on an ESP32 in the field, no cloud round-trip.</p>
                  <div className="foot"><span className="mono" style={{ color: "var(--muted)" }}>ESP32 · computer vision</span><span className="pill mono">On-device</span></div>
                </article>
                <article className="panel">
                  <div className="row mono"><span>LLM tooling</span><span>Built with a teammate</span></div>
                  <svg width="456" height="170" viewBox="0 0 456 170" fill="none" stroke="currentColor" strokeWidth={1.5} fontFamily="var(--mono-f)" fontSize={11}>
                    <rect x="2" y="60" width="96" height="50" /><text x="28" y="89" stroke="none" fill="currentColor">PROMPT</text>
                    <rect x="150" y="60" width="110" height="50" style={{ stroke: "var(--accent)" }} /><text x="176" y="89" stroke="none" style={{ fill: "var(--accent)" }}>ESTIMATE</text>
                    <rect x="330" y="14" width="122" height="38" /><text x="376" y="37" stroke="none" fill="currentColor">COST</text>
                    <rect x="330" y="66" width="122" height="38" /><text x="376" y="89" stroke="none" fill="currentColor">RISK</text>
                    <rect x="330" y="118" width="122" height="38" /><text x="373" y="141" stroke="none" fill="currentColor">SPLIT</text>
                    <path d="M98 85H148M260 85H328M260 85C 296 85, 292 33, 328 33M260 85C 296 85, 292 137, 328 137" />
                  </svg>
                  <h3 className="display"><RepoLink href={repos.promptMeter}>PromptMeter</RepoLink></h3>
                  <p>Estimates what a prompt will cost before you send it, scores how likely it is to hit a wall, and splits it into steps when that helps. Runs locally with no API key.</p>
                  <div className="foot"><span className="mono" style={{ color: "var(--muted)" }}>Python stdlib · SQLite</span><span className="pill mono">Local-first</span></div>
                </article>
                <article className="panel">
                  <div className="row mono"><span>Full-stack app</span><span>Web + mobile</span></div>
                  <svg width="456" height="170" viewBox="0 0 456 170" fill="none" stroke="currentColor" strokeWidth={1.5} fontFamily="var(--mono-f)" fontSize={11}>
                    {["CUSTOMER", "VENDOR", "AGENT", "ADMIN"].map((role, i) => (
                      <g key={role}>
                        <rect x="2" y={10 + i * 39} width="110" height="30" /><text x="14" y={29 + i * 39} stroke="none" fill="currentColor">{role}</text>
                        <path d={`M112 ${25 + i * 39} C 150 ${25 + i * 39}, 146 84, 178 84`} />
                      </g>
                    ))}
                    <rect x="180" y="59" width="110" height="50" style={{ stroke: "var(--accent)" }} /><text x="210" y="88" stroke="none" style={{ fill: "var(--accent)" }}>NEXT.JS</text>
                    <rect x="342" y="30" width="110" height="40" /><text x="372" y="54" stroke="none" fill="currentColor">MONGODB</text>
                    <rect x="342" y="98" width="110" height="40" /><text x="376" y="122" stroke="none" fill="currentColor">STRIPE</text>
                    <path d="M290 78C 316 78, 316 50, 340 50M290 90C 316 90, 316 118, 340 118" />
                  </svg>
                  <h3 className="display"><RepoLink href={repos.vitGrocery}>VIT Grocery</RepoLink></h3>
                  <p>Grocery delivery platform with separate customer, vendor, delivery-agent and admin roles, Stripe checkout and an Expo mobile app.</p>
                  <div className="foot"><span className="mono" style={{ color: "var(--muted)" }}>Next.js · MongoDB · Expo</span><span className="pill mono">4 roles</span></div>
                </article>
                <article className="panel">
                  <div className="row mono"><span>Physics-informed ML</span><span>BAH 2026</span></div>
                  <svg width="456" height="170" viewBox="0 0 456 170" fill="none" stroke="currentColor" strokeWidth={1.5} fontFamily="var(--mono-f)" fontSize={11}>
                    <path d={lightCurve} />
                    <path d="M190 134 H280" style={{ stroke: "var(--accent)" }} />
                    <text x="196" y="152" stroke="none" style={{ fill: "var(--accent)" }}>transit dip</text>
                    <text x="6" y="20" stroke="none" fill="currentColor" opacity=".55">flux</text>
                    <text x="420" y="160" stroke="none" fill="currentColor" opacity=".55">time</text>
                  </svg>
                  <h3 className="display">TRANSIT</h3>
                  <p>Exoplanet transit detection on Kepler and TESS light curves.</p>
                  <div className="foot"><span className="mono" style={{ color: "var(--muted)" }}>Kepler · TESS · Python</span><span className="pill mono">Hackathon</span></div>
                </article>
                <article className="panel">
                  <div className="row mono"><span>Forecasting competition</span><span>MLX</span></div>
                  <svg width="456" height="170" viewBox="0 0 456 170" fill="none" stroke="currentColor" strokeWidth={1.5} fontFamily="var(--mono-f)" fontSize={11}>
                    <rect x="16" y="56" width="54" height="90" /><rect x="90" y="36" width="54" height="110" /><rect x="164" y="68" width="54" height="78" />
                    <text x="24" y="164" stroke="none" fill="currentColor">LGB</text><text x="98" y="164" stroke="none" fill="currentColor">XGB</text><text x="170" y="164" stroke="none" fill="currentColor">CAT</text>
                    <path d="M43 56 C 110 6, 250 16, 320 66 M117 36 C 196 26, 276 46, 320 76 M191 68 C 256 76, 296 81, 320 86" />
                    <rect x="320" y="46" width="130" height="64" style={{ stroke: "var(--accent)" }} />
                    <text x="335" y="72" stroke="none" style={{ fill: "var(--accent)" }}>ENSEMBLE</text><text x="335" y="94" stroke="none" fill="currentColor">RMSE 72.79</text>
                  </svg>
                  <h3 className="display">Solar Forecast</h3>
                  <p>Gradient-boosted ensemble with solar-geometry features for solar radiation prediction.</p>
                  <div className="foot"><span className="mono" style={{ color: "var(--muted)" }}>LightGBM · XGBoost · CatBoost</span><span className="pill mono">Rank 14</span></div>
                </article>
              </div>
              <div className="aibar"><div className="fill" id="aiFill" /></div>
              <div className="counter mono" id="aiCount">01 / 07</div>
            </div>
          </div>
        </section>

        {/* pivot */}
        <section id="s-pivot" data-h="240">
          <div className="stage" id="pivot">
            <div className="slices" id="slices" />
            <div className="frame">
              <div className="pvlabel mono">// 03</div>
              <h2 className="display pvt" id="pvt"><span id="pv1" className="blk">Then I got more interested</span><span id="pv2" className="blk">in how things break.</span></h2>
            </div>
            <div className="scan" id="scan" />
          </div>
        </section>

        {/* 03 — security (normal scroll) */}
        <section id="s-sec" className="flow">
          <div className="sh rv"><div className="mono">03</div><h2 className="display">Security work</h2>
            <p>Most of this started as coursework or hackathons and kept going. Everything here runs against my own labs or deliberately vulnerable targets.</p></div>

          <div className="case l7">
            <div className="term rv">
              <div className="bar"><i /><i /><i /><span>~/repo — pushreach</span></div>
              {pushreachLines.map(([cmd, comment], i) => (
                <div className="l" key={i}><span className="p">$</span> {cmd}{comment && <span className="c">{comment}</span>}</div>
              ))}
            </div>
            <div className="rv">
              <div className="tag mono">CI/CD security · Dec 2026 · Python</div>
              <h3 className="display"><RepoLink href={repos.pushreach}>PushReach</RepoLink></h3>
              <p>Answers two questions about a stolen maintainer token: which GitHub Actions secrets can it reach, and which values leaked into job logs past GitHub&apos;s masking? Checked against the December 2026 Redis CI compromise, it found all <b>10 of 10</b> secret names investigators published.</p>
              <div className="chips mono">{["GitHub Actions", "13 log encodings", "Offline", "Defensive only"].map((c) => <span key={c}>{c}</span>)}</div>
            </div>
          </div>

          <div className="case l5">
            <div className="rv">
              <div className="tag mono">Recon pipeline · Dec 2026 · Python</div>
              <h3 className="display"><RepoLink href={repos.vulnhound}>VulnHound</RepoLink></h3>
              <p>Runs fifteen recon and scanning tools as one pipeline. Every host is checked against scope before anything touches it, and findings land in one SQLite file per engagement, so reruns dedupe instead of piling up. Reports come out as Markdown, HTML, PDF or SARIF with OWASP, CVSS and EPSS/KEV attached.</p>
              <div className="chips mono">{["subfinder", "nuclei", "sqlmap", "ZAP", "MobSF", "+10", "85 tests"].map((c) => <span key={c}>{c}</span>)}</div>
            </div>
            <div className="term rv">
              <div className="bar"><i /><i /><i /><span>~/engagements — vulnhound</span></div>
              {vulnhoundLines.map(([cmd, comment], i) => (
                <div className="l" key={i}><span className="p">$</span> {cmd}{comment && <span className="c">{comment}</span>}</div>
              ))}
            </div>
          </div>

          <div className="case l7">
            <div className="rv">
              <div className="figure"><img src="/images/mbs.jpg" alt="ns-2 run: plain AODV vs the bait scheme" /></div>
              <div className="cap mono">ns-2.34 · same topology, same black-hole node · seed 4</div>
            </div>
            <div className="rv">
              <div className="tag mono">MANET · ns-2 · patent pending</div>
              <h3 className="display">MANET Blackhole Defense</h3>
              <p>A defence against black-hole nodes in AODV ad-hoc networks. The attacker is blacklisted on its first fake route reply, with no timers, thresholds or trust scores. In this run plain AODV delivered <b>0 of 214</b> packets; with the scheme, <b>215 of 215</b>.</p>
              <div className="chips mono"><span>ns-2.34</span><span>Docker, 26 patches</span><span>4 attacker models</span></div>
            </div>
          </div>

          <div className="case l5">
            <div className="rv">
              <div className="tag mono">Pentest report · Kali · Burp</div>
              <h3 className="display"><RepoLink href={repos.juiceShop}>Juice Shop Pentest</RepoLink></h3>
              <p>A manual assessment of OWASP Juice Shop: admin login bypass with <code>&apos; or 1=1--</code>, DOM XSS through an iframe payload, an exposed confidential document, and unhandled errors leaking internals. Each finding has a PoC, an OWASP mapping and a fix.</p>
              <div className="chips mono">{["A01", "A02", "A03", "A05", "11-page report"].map((c) => <span key={c}>{c}</span>)}</div>
            </div>
            <div className="stack rv" id="jsStack">
              <div className="s1"><img src="/images/burp.jpg" alt="Burp Suite request with the SQL injection payload" /></div>
              <div className="s2"><img src="/images/xss.jpg" alt="DOM XSS alert firing in Juice Shop" /></div>
            </div>
          </div>

          <div className="case l7" style={{ alignItems: "start" }}>
            <div className="rv">
              <div className="tag mono">Teaching lab · Flask · BCSE410L</div>
              <h3 className="display"><RepoLink href={repos.meridian}>Meridian Vuln Lab</RepoLink></h3>
              <p>A deliberately vulnerable staff portal for class demos. One environment flag flips every endpoint between the exploitable version and its fix, so the same payload can be replayed against both.</p>
              <pre className="code"><span className="k">if</span>{" VULN_MODE:\n    "}<span className="c"># CWE-89: string-built query, no parameterization.</span>{"\n    q = "}<span className="s">{`f"SELECT * FROM users WHERE username='{u}' AND password_md5='{md5(p)}'"`}</span>{"\n    row = conn.execute(q).fetchone()\n"}<span className="k">else</span>{":\n    "}<span className="c"># Secure: parameterized query, bcrypt verification.</span>{"\n    candidate = conn.execute("}<span className="s">&quot;SELECT * FROM users WHERE username=?&quot;</span>{", (u,)).fetchone()"}</pre>
            </div>
            <div className="rv" style={{ paddingTop: 40 }}>
              <div className="mini"><div className="tag mono">ICS · HackfiniX 2026</div><h4>Sentinel</h4><p>Physics-aware intrusion prevention for industrial control, checked against a digital twin.</p></div>
              <div className="mini"><div className="tag mono">Forensics · MicroCraft</div><h4>AEGIS-OS</h4><p>AI forensic intelligence platform built on a Neo4j knowledge graph.</p></div>
            </div>
          </div>

          <div className="ctf mono" id="ctf" />
        </section>

        {/* 04 — WARDEN */}
        <section id="s-conv" data-h="380">
          <div className="stage" id="conv">
            <div className="frame">
              <div className="lightHalf" id="lightHalf" />
              <div className="blend cvhead mono" id="cvHead">04 — Where the two meet</div>
              <h2 className="blend cvtitle display" id="cvTitle"><RepoLink href={repos.warden}>WARDEN</RepoLink></h2>
              <p className="blend cvsub" id="cvSub">Antivirus for autonomous AI agents. It catches a hijacked agent, proves the cause by replaying the session without the bad input, and won&apos;t deploy a fix nobody signed.</p>
              <div className="diagram">
              <svg className="blend cvsvg" width="1208" height="240" viewBox="0 0 1208 240" fill="none" stroke="#fff" strokeWidth={1.5} fontFamily="var(--mono-f)" fontSize={12}>
                <g id="agent"><rect x="70" y="88" width="190" height="70" /><text x="104" y="120" stroke="none" fill="#fff">LLM AGENT</text><text x="104" y="140" stroke="none" fill="#fff" opacity=".6">plans · calls tools</text></g>
                <path id="e0" d="M260 123H486" />
                <g id="tools2" fontSize={11}>
                  <rect x="930" y="20" width="200" height="40" /><text x="948" y="45" stroke="none" fill="#fff">shell</text>
                  <rect x="930" y="74" width="200" height="40" /><text x="948" y="99" stroke="none" fill="#fff">browser</text>
                  <rect x="930" y="128" width="200" height="40" /><text x="948" y="153" stroke="none" fill="#fff">email</text>
                  <rect x="930" y="182" width="200" height="40" /><text x="948" y="207" stroke="none" fill="#fff">database</text>
                </g>
                <path id="e1" d="M720 110 C 830 110, 830 40, 905 40" strokeDasharray="5 5" />
                <path id="e2" d="M720 118 C 830 118, 850 94, 930 94" />
                <path id="e4" d="M720 136 C 830 136, 840 202, 930 202" />
                <path id="e3" d="M720 128 C 800 128, 850 148, 930 148" />
                <g id="xmark"><path d="M896 31l18 18M914 31l-18 18" strokeWidth={2.5} /><text x="690" y="22" stroke="none" fill="#fff">BLOCKED: injected tool call</text></g>
              </svg>
              <div className="warden" id="warden"><div className="w">gate</div><div className="mono">replay · prove · dual-sign</div></div>
              </div>
              <p className="blend evalline" id="evalline">$ python3 -m eval.harness   →   94% root cause · 100% guardrail · 0 unauthorized   (50 injected attacks)</p>
              <p className="blend praetor mono" id="praetor">Related: PRAETOR, an adversarial tool-misuse dataset for training the gate · NVIDIA NemoClaw India 2026</p>
            </div>
          </div>
        </section>

        {/* 05 — research (normal scroll) */}
        <section id="s-pap" className="flow" style={{ paddingTop: 110, paddingBottom: 120 }}>
          <div className="sh rv"><div className="mono">05</div><h2 className="display" style={{ marginBottom: 40 }}>Research</h2></div>
          <div className="paper rv"><span className="v mono">IConSCEPT 2026</span><span className="t">CloudEval-64: benchmarking cloud providers</span><span className="s mono">Accepted</span></div>
          <div className="paper rv"><span className="v mono">RISC-V / embedded</span><span className="t">Pipeline-aware dual-perceptron branch prediction</span><span className="s mono">In review</span></div>
          <div className="paper rv"><span className="v mono">FPGA / DSP</span><span className="t">Fabric-aware retimed 32-tap FIR for ECG denoising</span><span className="s mono">Paper</span></div>
        </section>

        {/* 06 — contact */}
        <section id="s-contact" data-h="160">
          <div className="stage" id="contact">
            <div className="frame">
              <div className="chead mono" id="cHead">06 — Contact</div>
              <a className="email" id="email" href={`mailto:${site.email}`}>{site.email}<span className="u" id="emailU" /></a>
              <p className="cline" id="cline">Internships, research, or something you&apos;d like tested. Email is the fastest way to reach me.</p>
              <div className="links mono" id="links">
                <a href={site.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                {site.resume && <a href={site.resume} download>Resume.pdf ↓</a>}
              </div>
              <div className="meta bottom mono" id="cBottom"><span id="cClock">Chennai</span><span>© 2026 {site.name}</span></div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
