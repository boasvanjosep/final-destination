/* ==========================================================================
   CUSTOMIZABLE HIJACK PRANK & REDIRECT CONFIGURATION
   Edit PRANK_CONFIG below to change destination URL, timing, or reveal text.
   ========================================================================== */

window.PRANK_CONFIG = {
  // Final destination Google Sheets URL
  destinationUrl: 'https://docs.google.com/spreadsheets/d/1RJLYquqjeNbeoOb969tRUDY5SSIZZ3kOA5TC7HnuHgE/edit?usp=drivesdk',

  // Automatically redirect to destinationUrl after the brief reveal punchline
  autoRedirect: true,

  // Timing calibrated for ~4.5 seconds total from page open to redirect
  timing: {
    initialPauseMs: 100,
    charTypeMs: 22,
    postEnterMs: 55,
    freezeMs: 120,
    glitchMs: 320,
    redirectDelayMs: 1450
  },

  // Protocol header displayed inside the framed banner box
  protocolTitle: 'SECURE SHELL ACCESS PROTOCOL',
  protocolVersion: 'Version 2.1.5 (Build 20241012)',

  // Punchline reveal shown briefly before automatic redirect
  reveal: {
    tag: '[ SYSTEM OVERRIDE COMPLETE // 100% ]',
    headline: 'ACCESS GRANTED.',
    subtext: 'Tenang, laptop kamu aman! Kamu cuma kena prank.',
    banner: 'MEMBUKA REKAP NILAI...',
    fallbackButtonLabel: '[ BUKA REKAP NILAI ]',
    replayButtonLabel: '[ REPLAY PRANK ]',
    redirectingPrefix: 'Mengalihkan ke Google Sheets dalam',
    redirectingNowText: 'Membuka Google Sheets sekarang...'
  },

  // Fast initial hijack takeover lines
  bootSequence: [
    { text: '[!] WARNING: Unauthorized remote session detected', type: 'warn', delay: 75 },
    { text: '[*] Hijacking local terminal control...', type: 'normal', delay: 75 }
  ],

  // 5 rapid automated stages (total ~2.6s including auto-typing)
  stages: [
    {
      command: 'access',
      jaLabel: 'システムアクセス',
      targetProgress: 20,
      telemetry: {
        cpu: [46, 58],
        memory: [52, 62],
        network: '接続中...',
        security: 'レベル4',
        encryption: '有効'
      },
      firewallTarget: { mode: 'scan-start', count: 5 },
      logs: [
        { text: '[*] Hijacking system privileges (SSH-2.0-OpenSSH_8.9)...', type: 'normal', delay: 95 },
        { text: '[+] Root override granted: token 0x7F9A-SIM', type: 'success', delay: 95 }
      ]
    },
    {
      command: 'scan',
      jaLabel: 'ポートスキャン',
      targetProgress: 40,
      telemetry: {
        cpu: [62, 75],
        memory: [64, 76],
        network: 'スキャン中...',
        security: 'レベル3',
        encryption: '有効'
      },
      firewallTarget: { mode: 'scan-sweep', count: 10 },
      logs: [
        { text: '[*] Scanning target workspace & cloud links...', type: 'normal', delay: 95 },
        { text: '[+] Target located: Sistem_Digital_Rekap_Nilai.sheet', type: 'success', delay: 95 }
      ]
    },
    {
      command: 'breach',
      jaLabel: 'ファイアウォール解析',
      targetProgress: 60,
      telemetry: {
        cpu: [78, 89],
        memory: [77, 87],
        network: '解析中...',
        security: 'レベル1',
        encryption: '有効'
      },
      firewallTarget: { mode: 'breach-all', count: 15 },
      logs: [
        { text: '[!] High security firewall detected (15 nodes)', type: 'warn', delay: 95 },
        { text: '[+] All 15 firewall sectors bypassed', type: 'success', delay: 100 }
      ]
    },
    {
      command: 'decrypt',
      jaLabel: '暗号解読',
      targetProgress: 80,
      telemetry: {
        cpu: [87, 94],
        memory: [84, 92],
        network: '復号中...',
        security: 'レベル1',
        encryption: '解除'
      },
      firewallTarget: { mode: 'breach-all', count: 15 },
      logs: [
        { text: '[*] Cracking vault keystream (AES-4096-SIM)...', type: 'normal', delay: 95 },
        { text: '[+] Encryption disabled: grade data unlocked', type: 'success', delay: 95 }
      ]
    },
    {
      command: 'download',
      jaLabel: 'データ抽出',
      targetProgress: 100,
      telemetry: {
        cpu: [94, 99],
        memory: [92, 97],
        network: '転送中...',
        security: '解除済',
        encryption: '解除'
      },
      firewallTarget: { mode: 'breach-all', count: 15 },
      logs: [
        { text: '[*] Extracting final_destination_rekap.xlsx (892 MB/s)...', type: 'normal', delay: 95 },
        { text: '[!] OVERRIDE COMPLETE - LAUNCHING PAYLOAD...', type: 'warn', delay: 105 }
      ]
    }
  ]
};
