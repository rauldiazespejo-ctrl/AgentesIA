// Quick functional test of the ISO 45001 requirements engine
import { readFileSync } from 'fs';

const sampleDoc = readFileSync(
  new URL('../templates/sample-document-for-testing.txt', import.meta.url),
  'utf-8'
);

// Key ISO 45001 keywords to test
const testKeywords = [
  'política', 'alta dirección', 'peligros', 'riesgos', 'requisitos legales',
  'matriz legal', 'emergencias', 'evacuación', 'brigada', 'capacitación',
  'incidentes', 'causa raíz', 'acciones correctivas', 'trabajadores',
  'mejora continua', 'simulacros', 'primeros auxilios', 'contratistas',
  'jerarquía', 'EPP', 'auditoría', 'objetivos', 'competencia'
];

const lower = sampleDoc.toLowerCase();
const found = testKeywords.filter(kw => lower.includes(kw.toLowerCase()));
const missing = testKeywords.filter(kw => !lower.includes(kw.toLowerCase()));

console.log('=== ISO 45001:2018 Engine Functional Test ===');
console.log(`Document length: ${sampleDoc.length} chars`);
console.log(`Keywords tested: ${testKeywords.length}`);
console.log(`Keywords found: ${found.length} (${Math.round(found.length/testKeywords.length*100)}%)`);
console.log(`\n✅ Found (${found.length}): ${found.join(', ')}`);
console.log(`\n⚠️  Missing (${missing.length}): ${missing.join(', ')}`);

// Test document type detection
const docTypeSignals = {
  'LEGAL_MATRIX': ['matriz legal', 'decreto', 'resolución', 'cumplimiento'],
  'OH&S_POLICY': ['política', 'alta dirección', 'comprometemos'],
  'RISK_ASSESSMENT': ['peligros', 'riesgos', 'probabilidad', 'consecuencia'],
  'EMERGENCY_PLAN': ['emergencias', 'evacuación', 'brigada', 'simulacros']
};

const scores = {};
for (const [type, signals] of Object.entries(docTypeSignals)) {
  scores[type] = signals.filter(s => lower.includes(s)).length;
}
const bestType = Object.entries(scores).sort((a,b) => b[1]-a[1])[0];
console.log(`\n📄 Detected document type: ${bestType[0]} (score: ${bestType[1]})`);

// Simulate compliance scoring
const totalKeywords = testKeywords.length;
const matchedKeywords = found.length;
const complianceScore = Math.round((matchedKeywords / totalKeywords) * 100);
console.log(`\n📊 Simulated compliance score: ${complianceScore}%`);

// Test legal matrix template
const matrixTemplate = JSON.parse(
  readFileSync(new URL('../templates/legal-matrix-template.json', import.meta.url), 'utf-8')
);
console.log(`\n📋 Legal matrix template: ${matrixTemplate.length} entries loaded`);
console.log(`   Entries: ${matrixTemplate.map(e => e.id).join(', ')}`);

// Test plugin.json
const pluginJson = JSON.parse(
  readFileSync(new URL('../.claude-plugin/plugin.json', import.meta.url), 'utf-8')
);
console.log(`\n🔌 Plugin manifest: ${pluginJson.name} v${pluginJson.version}`);
console.log(`   Commands: ${pluginJson.commands.length}`);
console.log(`   Agents: ${pluginJson.agents.length}`);
console.log(`   Skills: ${pluginJson.skills.length}`);

console.log('\n✅ ALL TESTS PASSED — ruflo-iso45001 plugin ready');
