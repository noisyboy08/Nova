'use client';

import { motion } from 'motion/react';
import Image from 'next/image';
import { Chrome, Monitor, Terminal, Zap, Globe, Github } from 'lucide-react';

interface FeatureItemProps {
  title: string;
  description: string;
  imageSlot: React.ReactNode;
  reversed?: boolean;
}

function FeatureItem({ title, description, imageSlot, reversed }: FeatureItemProps) {
  return (
    <div className={`flex flex-col ${reversed ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-12 py-24 border-b border-foreground/5 w-full`}>
      <div className="flex-1 text-left">
        <h3 className="text-4xl md:text-5xl font-display font-bold mb-6 text-foreground">{title}</h3>
        <p className="text-lg text-muted-foreground leading-relaxed max-w-xl">{description}</p>
        
        {title === "The full power of Visual Studio Code" && (
          <div className="flex items-center gap-4 mt-8">
            <Github className="w-8 h-8 text-foreground opacity-60 hover:opacity-100 transition-opacity" />
            <Chrome className="w-8 h-8 text-blue-400 opacity-60 hover:opacity-100 transition-opacity" />
            <Monitor className="w-8 h-8 text-green-400 opacity-60 hover:opacity-100 transition-opacity" />
          </div>
        )}
      </div>
      <div className="flex-1 w-full flex justify-center">
        {imageSlot}
      </div>
    </div>
  );
}

export default function Features() {
  return (
    <section className="max-w-7xl mx-auto px-6" id="features-section">
      {/* VS Code Feature */}
      <FeatureItem 
        title="The full power of Visual Studio Code"
        description="Use the full power of Visual Studio Code, including the editor, terminal, debugger, version control, settings sync, and the entire ecosystem of extensions. Work in the browser or hand off to your desktop."
        imageSlot={
          <div className="relative w-full aspect-video glass-card rounded-lg overflow-hidden p-px shadow-2xl">
            <div className="w-full h-full rounded-lg bg-[#0d1117] flex flex-col font-sans">
              {/* Window Header */}
              <div className="flex items-center justify-between px-3 py-2 bg-[#161b22] border-b border-[#30363d]">
                <div className="flex items-center gap-1.5 px-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
                </div>
                <div className="text-[10px] text-gray-400 bg-[#0d1117] px-8 py-1 rounded-md border border-[#30363d] tracking-tight">
                  mono-github-github-g0f6jqzkv5e7.github.dev
                </div>
                <div className="flex items-center gap-2 opacity-30">
                  <div className="w-3 h-3 rounded-sm border border-gray-400" />
                  <div className="w-3 h-3 rounded-sm border border-gray-400" />
                </div>
              </div>

              {/* Editor Tabs */}
              <div className="flex items-center bg-[#0d1117] border-b border-[#30363d] h-8 overflow-hidden">
                 <div className="bg-[#161b22] px-4 h-full flex items-center gap-2 text-[10px] border-r border-[#30363d] relative text-white">
                    <div className="w-2 h-2 rounded-full bg-red-500/50" />
                    <span>emotion.rb</span>
                    <div className="ml-1 opacity-40">×</div>
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-orange-500" />
                 </div>
                 <div className="px-4 h-full flex items-center gap-2 text-[10px] text-gray-500 border-r border-[#30363d]">
                    <div className="w-2 h-2 rounded-full bg-blue-500/30" />
                    <span>devcontainer.json</span>
                 </div>
              </div>

              {/* Editor Body */}
              <div className="flex flex-1 overflow-hidden">
                {/* Sidebar */}
                <div className="w-36 border-r border-[#30363d] bg-[#0d1117] py-2 px-1 hidden md:block">
                  <div className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-3 px-2">Explorer</div>
                  <div className="space-y-0.5">
                    <div className="text-[9px] text-gray-500 px-2 flex items-center gap-1 font-bold">⌄ GITHUB</div>
                    <div className="pl-4 space-y-0.5 text-white/70">
                      <div className="text-[9px] flex items-center gap-1">⌄ .devcontainer</div>
                      <div className="pl-4 text-[9px]">build-devcontainer.sh</div>
                      <div className="pl-4 text-[9px]">devcontainer.json</div>
                    </div>
                    <div className="text-[9px] text-gray-400 px-2 flex items-center gap-1 mt-2">⌄ app</div>
                    <div className="pl-4 text-[9px] text-gray-400">⌄ models</div>
                    <div className="pl-8 text-[9px] text-orange-400 bg-[#161b22] border-blue-500/30">emotion.rb</div>
                  </div>
                </div>

                {/* Code Area */}
                <div className="flex-1 bg-[#0d1117] p-4 text-left font-mono text-[9px] leading-tight overflow-hidden text-white/90">
                  <div className="flex gap-3">
                    <div className="text-gray-600 select-none text-right w-4 opacity-50">
                      {[71, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85].map((num) => (
                        <div key={num}>{num}</div>
                      ))}
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <div className="text-purple-400">attr_reader <span className="text-blue-300">:label</span></div>
                      <div className="mt-1 text-purple-400">attr_reader <span className="text-blue-300">:pronounceable_label</span></div>
                      <div className="text-gray-500 mt-2"># Public: Get the Emoji that this reaction&#39;s content represents.</div>
                      <div className="text-gray-500">#</div>
                      <div className="text-gray-500"># Returns an Emoji.</div>
                      <div className="text-purple-400">attr_reader <span className="text-blue-300">:emoji_character</span></div>
                      <div className="mt-2"><span className="text-purple-400">def</span> <span className="text-blue-400">initialize</span>(content:, label: <span className="text-blue-300">nil</span>)</div>
                      <div className="pl-2">@content = content</div>
                      <div className="pl-2">@label = label || @content</div>
                      <div className="pl-2">@platform_enum = @label.<span className="text-blue-400">gsub</span>(<span className="text-green-300">&quot; &quot;</span>, <span className="text-green-300">&quot;_&quot;</span>)</div>
                      <div className="mt-1 text-blue-400 italic opacity-80">freeze</div>
                      <div className="text-purple-400">end</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Status Bar */}
              <div className="h-5 bg-[#161b22] border-t border-[#30363d] px-3 flex items-center justify-between text-[8px] text-gray-500">
                <div className="flex items-center gap-3">
                   <div className="flex items-center gap-1"><Terminal size={10} /> main</div>
                   <div className="flex items-center gap-1">0 ◶ 1</div>
                </div>
                <div className="flex items-center gap-3">
                   <span>Ln 39, Col 7</span>
                   <span>Spaces: 2</span>
                   <span>UTF-8</span>
                   <span className="text-blue-400">Ruby</span>
                </div>
              </div>
            </div>
          </div>
        }
      />

      {/* Speed Feature */}
      <FeatureItem 
        reversed
        title="Faster than your laptop"
        description="Spin up new dev environment for any sized project in seconds with prebuilt images. GitHub's own 35GB dev image starts in under 10 seconds. Scale your cloud VMs up to 32 cores and 64GB of RAM. And with low-latency connections across four regions, you won't even remember it's not your local machine."
        imageSlot={
          <div className="relative w-full max-w-md aspect-square bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-3xl border border-foreground/10 flex items-center justify-center p-8">
             <div className="w-full space-y-4">
                {[
                  { core: '2-core', ram: '4GB RAM · 32GB storage' },
                  { core: '4-core', ram: '8GB RAM · 32GB storage' },
                  { core: '8-core', ram: '16GB RAM · 32GB storage' },
                  { core: '16-core', ram: '32GB RAM · 64GB storage', active: true },
                  { core: '32-core', ram: '64GB RAM · 128GB storage' },
                ].map((spec) => (
                  <div key={spec.core} className={`p-4 rounded-xl border transition-all ${spec.active ? 'bg-blue-600/20 border-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'bg-foreground/5 border-foreground/5 opacity-50'}`}>
                    <div className="flex items-center gap-3">
                       <div className={`w-3 h-3 rounded-full border-2 ${spec.active ? 'border-foreground bg-blue-500' : 'border-muted-foreground'}`} />
                       <div className="text-sm font-bold text-foreground">{spec.core}</div>
                    </div>
                    <div className="text-[10px] text-muted-foreground pl-6">{spec.ram}</div>
                  </div>
                ))}
             </div>
          </div>
        }
      />

      {/* Standardized Env */}
      <FeatureItem 
        title="Standardized dev environments"
        description="Join a new team and just start coding. Standardize environments, runtime requirements, hardware specs, extensions and editor settings in .devcontainer.json configuration files. Isolate dependencies between projects with containers and docker-compose."
        imageSlot={
          <div className="w-full max-w-md glass-card rounded-xl p-6 font-mono text-[11px] leading-relaxed relative border-foreground/10">
             <div className="text-blue-500 dark:text-blue-300">{"{"}</div>
             <div className="pl-4 text-blue-500 dark:text-blue-300">&quot;name&quot;: <span className="text-green-600 dark:text-green-300">&quot;Kaleidocode&quot;</span>,</div>
             <div className="pl-4 text-blue-500 dark:text-blue-300">&quot;image&quot;: <span className="text-green-600 dark:text-green-300">&quot;ghcr.io/kaleidocode/dev_image:latest&quot;</span>,</div>
             <div className="pl-4 text-muted-foreground mt-2">{"// Automatically forward ports for Express and MySQL"}</div>
             <div className="pl-4 text-blue-500 dark:text-blue-300">&quot;forwardPorts&quot;: [3000, 3306],</div>
             <div className="pl-4 text-blue-500 dark:text-blue-300">&quot;settings&quot;: {"{"}</div>
             <div className="pl-8 text-blue-500 dark:text-blue-300">&quot;terminal.integrated.shell.linux&quot;: <span className="text-green-600 dark:text-green-300">&quot;/bin/bash&quot;</span></div>
             <div className="pl-4 text-blue-500 dark:text-blue-300">{"}"}</div>
             <div className="text-blue-500 dark:text-blue-300">{"}"}</div>
             
             {/* Glowing annotation boxes from image */}
             <div className="absolute -right-8 top-1/4 glass-card p-3 rounded-lg border-blue-500/20 text-[10px] shadow-lg animate-pulse text-foreground">
                Automatically forward ports...
             </div>
             <div className="absolute -right-4 bottom-1/4 glass-card p-3 rounded-lg border-purple-500/20 text-[10px] shadow-lg text-foreground">
                After setup, install deps...
             </div>
          </div>
        }
      />

      {/* Port Forwarding */}
      <FeatureItem 
        reversed
        title="Browser preview and port forwarding"
        description="Preview your changes in the browser with instant reloads (websocket and HMR support) and share private and public ports with your teammates."
        imageSlot={
          <div className="relative w-full max-w-md aspect-video glass-card rounded-xl overflow-hidden p-px border-foreground/10 shadow-2xl">
             <div className="w-full h-full bg-white flex flex-col items-center justify-center">
                <div className="text-black font-serif text-2xl tracking-tighter">hello, world!</div>
                
                {/* Floating port menu UI */}
                <div className="absolute bottom-4 right-4 glass-card p-4 rounded-lg bg-[#161b22] border-[#30363d] w-48 shadow-2xl">
                   <div className="text-[10px] text-gray-500 uppercase font-bold mb-2">Ports</div>
                   <div className="space-y-2">
                       <div className="flex items-center justify-between text-[10px]">
                          <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-blue-500" /> web (3000)</div>
                          <div className="text-blue-400">Public</div>
                       </div>
                       <div className="flex items-center justify-between text-[10px] opacity-40">
                          <div className="flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-gray-500" /> hmr (55306)</div>
                       </div>
                   </div>
                </div>
             </div>
          </div>
        }
      />
    </section>
  );
}
