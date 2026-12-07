/* ==========================================================================
   CUSTOMIZABLE PRANK & SIMULATION CONFIGURATION
   Edit the values in PRANK_CONFIG below to personalize the reveal message,
   follow-up jokes, or banner text without modifying application logic.
   ========================================================================== */

window.PRANK_CONFIG = {
  // Protocol header displayed inside the framed banner box
  protocolTitle: 'SECURE SHELL ACCESS PROTOCOL',
  protocolVersion: 'Version 2.1.5 (Build 20241012)',

  // Dramatic reveal text shown after the 5-stage sequence reaches 100%
  reveal: {
    tag: '[ SYSTEM OVERRIDE COMPLETE // 100% ]',
    headline: 'ACCESS GRANTED.',
    subtext: "Congratulations! You've successfully hacked absolutely nothing.",
    banner: 'YOU HAVE BEEN PRANKED!',
    primaryButtonLabel: '[ OPEN CLASSIFIED LOOT ]',
    nextJokeButtonLabel: '[ SHOW ANOTHER SECRET ]',
    rebootButtonLabel: '[ REBOOT TERMINAL ]',
    humorousMessages: [
      '[LOOT_01] Decrypted file: "top_secret_master_plan.txt" -> Contents: Remember to drink water and stretch your back.',
      '[LOOT_02] Alert: The Cyber Police were notified, laughed for 10 seconds, and went back to lunch.',
      '[LOOT_03] Achievement Unlocked: "Hollywood Keyboard Warrior" - Typed 5 whole words with intense dramatic lighting.',
      '[LOOT_04] Extracted Database: 0 bytes of classified intel, 100% pure fictional CSS glow.',
      '[LOOT_05] Final Audit: No real networks, ports, firewalls, or files were touched. Go prank a friend with this URL!'
    ]
  },

  // Initial boot messages streamed on page load
  bootSequence: [
    { text: '[*] Initializing connection...', type: 'normal', delay: 220 },
    { text: '[*] Checking available protocols...', type: 'normal', delay: 260 },
    { text: '[+] SSH-2.0-OpenSSH_8.9 (simulated)', type: 'success', delay: 200 },
    { text: '[*] Testing connection security...', type: 'normal', delay: 260 },
    { text: '[+] TLS 1.3 established (local sandbox)', type: 'success', delay: 220 },
    { text: "[i] System ready. Enter 'access' to begin Stage 1/5.", type: 'muted', delay: 160 }
  ],

  // Ordered five-stage fictional simulation sequence
  stages: [
    {
      command: 'access',
      jaLabel: 'システムアクセス',
      targetProgress: 20,
      telemetry: {
        cpu: [42, 56],
        memory: [48, 60],
        network: '接続中...',
        security: 'レベル4',
        encryption: '有効'
      },
      firewallTarget: { mode: 'scan-start', count: 3 },
      logs: [
        { text: '[*] Attempting system authentication...', type: 'normal', delay: 260 },
        { text: '[!] Warning: High security detected', type: 'warn', delay: 320 },
        { text: '[*] Deploying advanced bypass modules...', type: 'normal', delay: 300 },
        { text: '[+] Authentication algorithms identified', type: 'success', delay: 260 },
        { text: '[*] Initiating system probe...', type: 'normal', delay: 280 },
        { text: '[+] Access layer initialized. Session token: 0x7F9A-SIM', type: 'success', delay: 240 },
        { text: "[i] Stage 1/5 complete. Next command: 'scan'", type: 'muted', delay: 180 }
      ]
    },
    {
      command: 'scan',
      jaLabel: 'ポートスキャン',
      targetProgress: 40,
      telemetry: {
        cpu: [58, 72],
        memory: [61, 74],
        network: 'スキャン中...',
        security: 'レベル3',
        encryption: '有効'
      },
      firewallTarget: { mode: 'scan-sweep', count: 8 },
      logs: [
        { text: '[*] Sweeping virtual subnet 198.51.100.0/24 (fictional)...', type: 'normal', delay: 280 },
        { text: '[*] Probing simulated service endpoints...', type: 'normal', delay: 320 },
        { text: '[+] Virtual port 22/tcp   OPEN  (sim-ssh-gateway)', type: 'success', delay: 220 },
        { text: '[+] Virtual port 443/tcp  OPEN  (sim-vault-tls)', type: 'success', delay: 220 },
        { text: '[+] Virtual port 8443/tcp OPEN  (sim-core-relay)', type: 'success', delay: 240 },
        { text: '[!] Perimeter firewall signature mapped: 15 active nodes', type: 'warn', delay: 280 },
        { text: "[i] Stage 2/5 complete. Next command: 'breach'", type: 'muted', delay: 180 }
      ]
    },
    {
      command: 'breach',
      jaLabel: 'ファイアウォール解析',
      targetProgress: 60,
      telemetry: {
        cpu: [76, 88],
        memory: [75, 86],
        network: '解析中...',
        security: 'レベル1',
        encryption: '有効'
      },
      firewallTarget: { mode: 'breach-all', count: 15 },
      logs: [
        { text: '[*] Analyzing fictional firewall matrix (15 nodes)...', type: 'normal', delay: 300 },
        { text: '[*] Injecting synthetic heuristic packet stream...', type: 'normal', delay: 340 },
        { text: '[!] Countermeasure flicker detected on sectors 01-05', type: 'warn', delay: 300 },
        { text: '[+] Sector 01-05 rule table bypassed (simulated)', type: 'success', delay: 280 },
        { text: '[+] Sector 06-10 rule table bypassed (simulated)', type: 'success', delay: 280 },
        { text: '[+] Sector 11-15 rule table bypassed (simulated)', type: 'success', delay: 300 },
        { text: '[+] Firewall status: ALL 15 NODES OVERRIDDEN', type: 'success', delay: 240 },
        { text: "[i] Stage 3/5 complete. Next command: 'decrypt'", type: 'muted', delay: 180 }
      ]
    },
    {
      command: 'decrypt',
      jaLabel: '暗号解読',
      targetProgress: 80,
      telemetry: {
        cpu: [84, 93],
        memory: [82, 90],
        network: '復号中...',
        security: 'レベル1',
        encryption: '解除'
      },
      firewallTarget: { mode: 'breach-all', count: 15 },
      logs: [
        { text: '[*] Mounting encrypted virtual partition /vault/core...', type: 'normal', delay: 280 },
        { text: '[*] Cipher suite detected: SIM-AES-4096-QUANTUM', type: 'normal', delay: 300 },
        { text: '[*] Running simulated keystream alignment...', type: 'normal', delay: 360 },
        { text: '[+] Key block #1 verified: 7f c2 9a 0e 44 b1', type: 'success', delay: 240 },
        { text: '[+] Key block #2 verified: 3d 88 f1 6c 20 e9', type: 'success', delay: 240 },
        { text: '[+] Vault encryption disabled (fictional payload unlocked)', type: 'success', delay: 280 },
        { text: "[i] Stage 4/5 complete. Final command: 'download'", type: 'muted', delay: 180 }
      ]
    },
    {
      command: 'download',
      jaLabel: 'データ抽出',
      targetProgress: 100,
      telemetry: {
        cpu: [92, 97],
        memory: [90, 95],
        network: '転送中...',
        security: '解除済',
        encryption: '解除'
      },
      firewallTarget: { mode: 'breach-all', count: 15 },
      logs: [
        { text: '[*] Packaging archive: final_destination_vault.tar.sim', type: 'normal', delay: 280 },
        { text: '[*] Opening high-bandwidth fictional tunnel...', type: 'normal', delay: 300 },
        { text: '[+] Transferring block 1/3 (342.8 MB/s simulated)...', type: 'success', delay: 340 },
        { text: '[+] Transferring block 2/3 (518.4 MB/s simulated)...', type: 'success', delay: 340 },
        { text: '[+] Transferring block 3/3 (891.2 MB/s simulated)...', type: 'success', delay: 360 },
        { text: '[+] Checksum verified: 100% payload integrity', type: 'success', delay: 260 },
        { text: '[!] FINALIZING ROOT OVERRIDE...', type: 'warn', delay: 350 }
      ]
    }
  ]
};
