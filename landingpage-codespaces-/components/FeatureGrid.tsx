'use client';

import { motion } from 'motion/react';
import { 
  Monitor, Settings, Cpu, Layers, Code2, Rocket, 
  Terminal, Search, FileCode, Play, GitBranch, 
  CheckCircle2, Box, Sparkles, Globe, Zap, Github,
  Activity, Bug, Database, History, TestTube2, LayoutTemplate
} from 'lucide-react';
import Image from 'next/image';

const addons = [
  { name: 'Python', icon: Code2, desc: 'Rich support for Python.', color: 'text-[#3776AB]', bg: 'bg-[#3776AB]/5' },
  { name: 'C/C++', icon: Box, desc: 'Adds language support for C/C++.', color: 'text-[#00599C]', bg: 'bg-[#00599C]/5' },
  { name: 'Jupyter', icon: Layers, desc: 'Provides basic notebook support.', color: 'text-[#F37626]', bg: 'bg-[#F37626]/5' },
  { name: 'ES Lint', icon: Settings, desc: 'Integrates ESLint JavaScript into VS Code.', color: 'text-[#4B32C3]', bg: 'bg-[#4B32C3]/5' },
  { name: 'Prettier', icon: Zap, desc: 'An opinionated code formatter for consistent style.', color: 'text-[#F7B93E]', bg: 'bg-[#F7B93E]/5' },
  { name: 'Material Icon Theme', icon: Monitor, desc: 'Material Design Icons for Visual Studio Code.', color: 'text-[#42A5F5]', bg: 'bg-[#42A5F5]/5' },
  { name: 'C#', icon: FileCode, desc: 'C# editing support for Visual Studio Code.', color: 'text-[#178600]', bg: 'bg-[#178600]/5' },
  { name: 'Vetur', icon: Globe, desc: 'Vue tooling for VS Code.', color: 'text-[#41B883]', bg: 'bg-[#41B883]/5' },
  { name: 'GitHub Copilot', icon: Rocket, desc: 'AI pair programmer trained on billions of lines of code.', color: 'text-foreground', bg: 'bg-foreground/5' },
  { name: 'GitLens', icon: GitBranch, desc: 'Supercharge the Git capabilities built into VS Code.', color: 'text-[#F05032]', bg: 'bg-[#F05032]/5' },
  { name: 'Debugger', icon: Play, desc: 'A lightweight debugger for Visual Studio Code.', color: 'text-[#CC0000]', bg: 'bg-[#CC0000]/5' },
];

export default function FeatureGrid() {
  return (
    <section className="py-32 relative overflow-hidden" id="feature-grid-section">
      {/* Background radial gradient stage - intensified for depth */}
      <div className="absolute top-0 left-0 w-full h-[120%] bg-[radial-gradient(circle_at_50%_35%,rgba(139,92,246,0.12),rgba(59,130,246,0.05),transparent_60%)] -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 relative z-10">
          <h2 className="text-4xl md:text-7xl font-display font-bold tracking-tight mb-8 text-foreground leading-[1.1]">
             Tabs, spaces, Monokai, Solarized, light, <br />
             dark, Prettier, Beautify...
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto font-mono text-[14px] leading-relaxed opacity-80">
             Every nerdy detail only you care about, configured just right, backed by your own dotfiles repository.
          </p>
        </div>

        {/* The Desktop/Editor Stack Stage */}
        <div className="relative mb-44 h-[400px] md:h-[680px] flex items-center justify-center [perspective:2000px]">
            
            {/* Left Mockup (Dark Sidebar focus) */}
            <motion.div 
               initial={{ opacity: 0, x: -100, rotateY: 20 }}
               whileInView={{ opacity: 0.25, x: -160, rotateY: 35 }}
               transition={{ duration: 1.5, ease: "easeOut" }}
               className="absolute left-1/2 -translate-x-full w-[680px] h-[480px] glass-card rounded-[24px] overflow-hidden border-white/[0.05] shadow-[0_30px_60px_rgba(0,0,0,0.5)] hidden xl:block pointer-events-none"
            >
               <div className="w-full h-full bg-[#0d1117] flex">
                  {/* Left Sidebar */}
                  <div className="w-12 bg-[#161b22] border-r border-white/5 flex flex-col items-center py-4 gap-6 opacity-40">
                     <div className="text-white"><FileCode size={20} /></div>
                     <Search size={20} />
                     <GitBranch size={20} />
                     <Bug size={20} />
                     <Box size={20} />
                  </div>
                  {/* Content Area */}
                  <div className="flex-1 p-8 font-mono text-[10px] leading-[1.6] opacity-30 select-none">
                     <div className="text-blue-400">import <span className="text-foreground">React</span> from <span className="text-orange-300">&quot;react&quot;</span></div>
                     <div className="h-4" />
                     <div className="text-purple-400">export function <span className="text-blue-300">ProductSubLanngContext</span>(props) {"{"}</div>
                     <div className="pl-4 text-foreground/70">const {"{ name, description }"} = props;</div>
                     <div className="pl-4 text-blue-400">return (</div>
                     <div className="pl-8 text-foreground/50">{"<div className=\"product-card\">"}</div>
                     <div className="pl-12 text-foreground/50">{"<h1>{name}</h1>"}</div>
                     <div className="pl-8 text-foreground/50">{"</div>"}</div>
                     <div className="pl-4 text-blue-400">);</div>
                     <div className="text-purple-400">{"}"}</div>
                  </div>
               </div>
            </motion.div>

            {/* Right Mockup (Dark File tree focus) */}
            <motion.div 
               initial={{ opacity: 0, x: 100, rotateY: -20 }}
               whileInView={{ opacity: 0.25, x: 160, rotateY: -35 }}
               transition={{ duration: 1.5, ease: "easeOut" }}
               className="absolute right-1/2 translate-x-full w-[680px] h-[480px] glass-card rounded-[24px] overflow-hidden border-white/[0.05] shadow-[0_30px_60px_rgba(0,0,0,0.5)] hidden xl:block pointer-events-none"
            >
               <div className="w-full h-full bg-[#0d1117] flex">
                  <div className="w-52 bg-[#161b22] border-r border-white/5 p-5 space-y-1.5 opacity-40 select-none">
                     <div className="text-[10px] uppercase font-bold text-gray-400 mb-6 tracking-wide">Outline</div>
                     <div className="text-[11px] text-foreground/80 flex items-center gap-2"><FileCode size={12} className="text-orange-400" /> DownloadError</div>
                     <div className="text-[11px] text-foreground flex items-center gap-2 bg-white/5 p-1 rounded"><FileCode size={12} className="text-blue-400" /> createApp</div>
                     <div className="pl-6 text-[10px] text-gray-500">repoInfo</div>
                     <div className="pl-6 text-[10px] text-gray-500">template</div>
                     <div className="pl-6 text-[10px] text-gray-500">repoUrl</div>
                     <div className="text-[11px] text-foreground/80 flex items-center gap-2 mt-4"><FileCode size={12} className="text-purple-400" /> isOnline</div>
                     <div className="pl-6 text-[10px] text-gray-500">displayedCommand</div>
                     <div className="text-[11px] text-red-400/80 flex items-center gap-2 mt-auto pt-10"><CheckCircle2 size={12} className="text-red-500" /> PROBLEMS</div>
                  </div>
                  <div className="flex-1 bg-[#010409] p-8 opacity-20 font-mono text-[10px] leading-relaxed">
                     <div className="text-gray-500">38 | const packages = () =&gt; {"{"}</div>
                     <div className="text-gray-500">39 |   let t = Date.now();</div>
                     <div className="text-gray-500">40 |   const bootstrap = () =&gt; {"{"}</div>
                     <div className="text-blue-400 pl-4">if (online) {"{"}</div>
                     <div className="pl-8 text-yellow-200/50">console.log(&quot;Booting...&quot;);</div>
                     <div className="text-blue-400 pl-4">{"}"}</div>
                  </div>
               </div>
            </motion.div>

            {/* Center Active Mockup (High Fidelity Light/Dark) */}
            <motion.div 
               initial={{ opacity: 0, y: 100, scale: 0.9 }}
               whileInView={{ opacity: 1, y: 0, scale: 1 }}
               viewport={{ once: true }}
               transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
               className="relative z-20 w-full max-w-5xl aspect-[16/10.5] glass-card rounded-[24px] overflow-hidden p-[2px] bg-gradient-to-br from-white/20 via-transparent to-white/10 dark:from-white/10 dark:to-transparent shadow-[0_50px_120px_rgba(0,0,0,0.5)]"
            >
               <div className="w-full h-full bg-[#fcfcfc] dark:bg-[#0d1117] rounded-[22px] overflow-hidden flex flex-col transition-colors duration-700">
                  {/* VS Code Title Bar */}
                  <div className="h-10 bg-[#f3f3f3] dark:bg-[#161b22] border-b border-foreground/[0.08] flex items-center px-4 justify-between">
                     <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
                        <div className="w-3 h-3 rounded-full bg-[#febc2e]" />
                        <div className="w-3 h-3 rounded-full bg-[#28c840]" />
                     </div>
                     <div className="flex-1 flex justify-center overflow-hidden">
                        <div className="flex items-center gap-px text-[10px] text-muted-foreground font-mono bg-foreground/[0.03] px-10 py-1 rounded-md border border-foreground/[0.05] max-w-[400px]">
                           <span className="opacity-50">nova-app &gt; src &gt; </span>
                           <span className="text-foreground font-medium">zerocheck.ql</span>
                        </div>
                     </div>
                     <div className="flex items-center gap-4 opacity-40">
                        <Monitor size={14} />
                        <Settings size={14} />
                     </div>
                  </div>

                  {/* Tabs Bar */}
                  <div className="h-9 bg-[#f3f3f3] dark:bg-[#0d1117] border-b border-foreground/[0.08] flex items-center text-[11px] font-medium text-muted-foreground">
                     <div className="px-4 h-full flex items-center gap-2 border-r border-foreground/[0.08] bg-white dark:bg-[#0d1117] text-foreground relative">
                        <span className="text-blue-400">nilcheck.ql</span>
                        <span className="opacity-40">×</span>
                        <div className="absolute top-0 left-0 right-0 h-px bg-blue-500" />
                     </div>
                     <div className="px-4 h-full flex items-center gap-2 border-r border-foreground/[0.08] opacity-60">
                        <span className="text-orange-400">zerocheck.ql</span>
                        <span className="opacity-0">×</span>
                     </div>
                  </div>

                  {/* Main Workbench */}
                  <div className="flex-1 flex overflow-hidden">
                     {/* Left Workspace Indicator (Active indicator line) */}
                     <div className="w-1 bg-blue-500/80" />
                     
                     {/* Editor Area */}
                     <div className="flex-1 flex flex-col">
                        <div className="flex-1 p-6 md:p-10 font-mono text-[11px] leading-relaxed text-foreground/80 overflow-hidden">
                           <div className="space-y-1">
                              <div className="text-muted-foreground/40 italic">/**</div>
                              <div className="flex gap-4">
                                 <span className="text-muted-foreground/20 w-4">1</span>
                                 <span className="text-muted-foreground/40 italic"> * @name Comparison with zero</span>
                              </div>
                              <div className="flex gap-4">
                                 <span className="text-muted-foreground/20 w-4">2</span>
                                 <span className="text-muted-foreground/40 italic"> * @description Finds comparisons between an unsigned value and zero.</span>
                              </div>
                              <div className="flex gap-4">
                                 <span className="text-muted-foreground/20 w-4">3</span>
                                 <span className="text-muted-foreground/40 italic"> * @id go/examples/unsignedges</span>
                              </div>
                              <div className="text-muted-foreground/40 italic"> */</div>
                              <div className="h-4" />
                              <div className="flex gap-4">
                                 <span className="text-muted-foreground/20 w-4">7</span>
                                 <span className="text-blue-500">import</span> <span className="text-foreground">go</span>
                              </div>
                              <div className="h-4" />
                              <div className="flex gap-4">
                                 <span className="text-muted-foreground/20 w-4">9</span>
                                 <span className="text-blue-500">from</span> <span className="text-foreground">DataFlow::RelationalComparisonNode cmp</span>
                              </div>
                              <div className="flex gap-4">
                                 <span className="text-muted-foreground/20 w-4">10</span>
                                 <span className="text-blue-500">where</span>
                              </div>
                              <div className="flex gap-4 pl-4 bg-blue-500/5 border-l border-blue-500/20">
                                 <span className="text-muted-foreground/20 w-4">11</span>
                                 <span>zero.getNumericValue() = 0 <span className="text-orange-500">and</span></span>
                              </div>
                              <div className="flex gap-4 pl-4 bg-blue-500/5 border-l border-blue-500/20">
                                 <span className="text-muted-foreground/20 w-4">12</span>
                                 <span>unsigned.getType().getUnderlyingType() <span className="text-blue-400">instanceof</span> UnsignedIntegerType</span>
                              </div>
                              <div className="flex gap-4 pl-4 bg-blue-500/5 border-l border-blue-500/20">
                                 <span className="text-muted-foreground/20 w-4">13</span>
                                 <span>cmp.leq(._, zero, unsigned, 0)</span>
                              </div>
                              <div className="flex gap-4">
                                 <span className="text-muted-foreground/20 w-4">14</span>
                                 <span className="text-blue-500">select</span> <span className="text-foreground">cmp, unsigned</span>
                              </div>
                           </div>
                        </div>

                        {/* Bottom Output Panel */}
                        <div className="h-1/3 bg-[#f3f3f3] dark:bg-[#010409] border-t border-foreground/[0.08] flex flex-col">
                           <div className="h-8 border-b border-foreground/[0.05] flex items-center px-4 gap-6 text-[10px] font-bold text-muted-foreground tracking-widest uppercase">
                              <span className="text-foreground border-b border-blue-500 pb-2 cursor-pointer transition-colors hover:text-foreground">Output</span>
                              <span className="cursor-pointer transition-colors hover:text-foreground">Terminal</span>
                              <span className="cursor-pointer transition-colors hover:text-foreground">Debug Console</span>
                              <div className="flex-1" />
                              <span className="flex items-center gap-1 cursor-pointer hover:bg-foreground/5 px-2 rounded"><Play size={10} /></span>
                           </div>
                           <div className="flex-1 p-4 font-mono text-[9px] text-muted-foreground leading-relaxed overflow-hidden">
                              <div>Executing 1 tests in 1 directories.</div>
                              <div>Extracting test database in /workspaces/codeql-go/ql/test/query-tests/definitions.</div>
                              <div>Compiling queries in /workspaces/codeql-go/ql/test/query-tests/definitions.</div>
                              <div className="text-green-500">[1/1 comp 5.3s eval 164ms] PASSED /workspaces/codeql-go/ql/test/query-tests/definitions/definitions.qlref</div>
                              <div className="font-bold text-foreground">All 1 tests passed.</div>
                           </div>
                        </div>
                     </div>

                     {/* Right Sidebar (Detailed like in image) */}
                     <div className="w-56 bg-[#f8f8f8] dark:bg-[#161b22] border-l border-foreground/[0.08] flex flex-col">
                        <div className="p-4 flex flex-col gap-6">
                           {/* Databases Section */}
                           <div>
                              <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase mb-2">
                                 <div className="flex items-center gap-1.5"><Database size={12} /> Databases</div>
                                 <Plus size={12} />
                              </div>
                              <div className="space-y-1.5">
                                 <div className="flex items-center gap-2 text-[10px] text-foreground font-medium">
                                    <CheckCircle2 size={10} className="text-green-500" /> github_codeql_8bb47b9 <span className="opacity-40 italic">python</span>
                                 </div>
                                 <div className="flex items-center gap-2 text-[10px] text-foreground font-medium bg-foreground/5 p-1 rounded">
                                    <CheckCircle2 size={10} className="text-green-500" /> github_codeql_8bb47b9 <span className="opacity-40 italic">javascript</span>
                                 </div>
                              </div>
                           </div>

                           {/* Query History Section */}
                           <div>
                               <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase mb-2">
                                 <div className="flex items-center gap-1.5"><History size={12} /> Query History</div>
                              </div>
                              <div className="bg-orange-500/10 border border-orange-500/20 p-2 rounded text-[10px] text-orange-600 dark:text-orange-400 font-medium">
                                 Run the &quot;CodeQL: Run Query&quot; command on a QL query.
                              </div>
                              <button className="w-full mt-2 py-1.5 bg-orange-500 text-white rounded text-[10px] font-bold hover:bg-orange-600 transition-colors">
                                 Run Query
                              </button>
                           </div>

                           {/* Testing Section */}
                           <div>
                               <div className="flex items-center justify-between text-[10px] font-bold text-muted-foreground uppercase mb-2">
                                 <div className="flex items-center gap-1.5"><TestTube2 size={12} /> Testing: Test Explorer</div>
                              </div>
                              <div className="space-y-1.5 pl-2 border-l border-foreground/[0.05]">
                                 <div className="flex items-center gap-2 text-[9px] text-muted-foreground">⌄ library-tests / semmle / go</div>
                                 <div className="flex items-center gap-2 text-[9px] text-muted-foreground">⌄ query-tests</div>
                                 <div className="flex items-center gap-2 text-[9px] text-foreground font-bold pl-2">⌄ definitions</div>
                                 <div className="flex items-center gap-2 text-[9px] text-foreground font-bold pl-4 group">
                                    <CheckCircle2 size={9} className="text-green-500" /> definitions.qlref <Play size={9} className="opacity-0 group-hover:opacity-100 ml-auto" />
                                 </div>
                              </div>
                           </div>
                        </div>
                        <div className="flex-1" />
                        <div className="p-4 border-t border-foreground/[0.05]">
                            <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase">
                              <LayoutTemplate size={12} /> AST Viewer
                            </div>
                        </div>
                     </div>
                  </div>

                  {/* Status Bar */}
                  <div className="h-6 bg-orange-500 dark:bg-orange-600 flex items-center px-3 justify-between text-[9px] text-white font-medium">
                     <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1 cursor-pointer hover:bg-white/10 px-1 rounded transition-colors"><Monitor size={10} /> Codespaces</div>
                        <div className="flex items-center gap-1 cursor-pointer hover:bg-white/10 px-1 rounded transition-colors"><GitBranch size={10} /> main</div>
                        <div className="flex items-center gap-1"><CheckCircle2 size={10} /> Published</div>
                     </div>
                     <div className="flex items-center gap-3">
                        <span>Ln 14, Col 70</span>
                        <span>Spaces: 2</span>
                        <span>UTF-8</span>
                        <span>CodeQL CLI v2.5.9</span>
                     </div>
                  </div>
               </div>
            </motion.div>
        </div>

        {/* Scrolling Extensions Sections */}
        <div className="space-y-12 relative z-10">
          {/* Row 1: Right to Left */}
          <div className="relative flex overflow-hidden py-4 -mx-6">
            <motion.div 
              animate={{ x: [0, -1920] }}
              transition={{ 
                duration: 40, 
                repeat: Infinity, 
                ease: "linear" 
              }}
              className="flex gap-6 min-w-max px-6"
            >
              {[...addons, ...addons].map((item, index) => (
                <div 
                  key={`${item.name}-${index}`}
                  className="glass-card w-[280px] p-4 rounded-xl hover:bg-foreground/[0.02] dark:hover:bg-foreground/[0.03] transition-all border-foreground/[0.06] dark:border-foreground/[0.1] group cursor-pointer shadow-sm hover:shadow-md flex-shrink-0"
                >
                   <div className="flex items-center gap-4">
                      <div className={`p-2.5 rounded-xl ${item.bg} ${item.color} group-hover:scale-105 transition-transform flex-shrink-0 shadow-inner`}>
                         <item.icon size={28} />
                      </div>
                      <div className="min-w-0">
                         <h4 className="font-bold text-[14px] text-foreground tracking-tight">{item.name}</h4>
                         <p className="text-[11px] text-muted-foreground line-clamp-2 leading-tight opacity-80">{item.desc}</p>
                      </div>
                   </div>
                </div>
              ))}
            </motion.div>
            
            {/* Gradient Fades for the edges */}
            <div className="absolute top-0 left-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-20 pointer-events-none" />
            <div className="absolute top-0 right-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-20 pointer-events-none" />
          </div>

          {/* Row 2: Left to Right */}
          <div className="relative flex overflow-hidden py-4 -mx-6">
            <motion.div 
              animate={{ x: [-1920, 0] }}
              transition={{ 
                duration: 35, 
                repeat: Infinity, 
                ease: "linear" 
              }}
              className="flex gap-6 min-w-max px-6"
            >
              {[...addons.reverse(), ...addons].map((item, index) => (
                <div 
                  key={`rev-${item.name}-${index}`}
                  className="glass-card w-[280px] p-4 rounded-xl hover:bg-foreground/[0.02] dark:hover:bg-foreground/[0.03] transition-all border-foreground/[0.06] dark:border-foreground/[0.1] group cursor-pointer shadow-sm hover:shadow-md flex-shrink-0"
                >
                   <div className="flex items-center gap-4">
                      <div className={`p-2.5 rounded-xl ${item.bg} ${item.color} group-hover:scale-105 transition-transform flex-shrink-0 shadow-inner`}>
                         <item.icon size={28} />
                      </div>
                      <div className="min-w-0">
                         <h4 className="font-bold text-[14px] text-foreground tracking-tight">{item.name}</h4>
                         <p className="text-[11px] text-muted-foreground line-clamp-2 leading-tight opacity-80">{item.desc}</p>
                      </div>
                   </div>
                </div>
              ))}
            </motion.div>

            {/* Gradient Fades */}
            <div className="absolute top-0 left-0 bottom-0 w-32 bg-gradient-to-r from-background to-transparent z-20 pointer-events-none" />
            <div className="absolute top-0 right-0 bottom-0 w-32 bg-gradient-to-l from-background to-transparent z-20 pointer-events-none" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Plus({ size, ...props }: any) {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
