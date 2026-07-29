<script setup lang="ts">
import { ref, computed } from 'vue'

type State = 'plaintext' | 'encrypted' | 'stored'

const state = ref<State>('plaintext')

const states: Record<State, { label: string; icon: string }> = {
  plaintext: { label: 'Plaintext', icon: '📖' },
  encrypted: { label: 'Encrypted', icon: '🔒' },
  stored: { label: 'Stored (CAS)', icon: '🗄️' },
}

const lines = computed(() => {
  if (state.value === 'plaintext') {
    return [
      { type: 'comment', text: '// Database configuration' },
      { type: 'sep', text: '// <( BEGIN db_url )>' },
      { type: 'plain', text: 'postgres://prod:5432/secrets' },
      { type: 'sep', text: '// <( END db_url )>' },
      { type: 'blank', text: '' },
      { type: 'comment', text: '// API keys — classified' },
      { type: 'sep', text: '// <( BEGIN api_key )>' },
      { type: 'plain', text: 'sk-abc123def456ghi789jkl012mno345' },
      { type: 'sep', text: '// <( END api_key )>' },
    ]
  } else if (state.value === 'encrypted') {
    return [
      { type: 'comment', text: '// Database configuration' },
      { type: 'sep-encrypted', text: '// <( ENCRYPTED db_url pbkdf:$argon2id$... cipher:aes-256-siv )>' },
      { type: 'cipher', text: '// <( DATA SGVsbG8gV29ybGQhIFRoaXMgaXMgZW5jcnlwdGVk )>' },
      { type: 'cipher', text: '// <( DATA ZGF0YS4gVGhlIGNpcGhlcnRleHQgaXMgaW5kaxN0aW5n )>' },
      { type: 'sep-encrypted', text: '// <( END db_url )>' },
      { type: 'blank', text: '' },
      { type: 'comment', text: '// API keys — classified' },
      { type: 'sep-encrypted', text: '// <( ENCRYPTED api_key pbkdf:$argon2id$... cipher:aes-256-siv )>' },
      { type: 'cipher', text: '// <( DATA c2stYWJjMTIzZGVmNDU2Z2hpNzg5amtsMDEybW5vMzQ1 )>' },
      { type: 'sep-encrypted', text: '// <( END api_key )>' },
    ]
  } else {
    return [
      { type: 'comment', text: '// Database configuration' },
      { type: 'sep-stored', text: '// <( STORED db_url ct sha3-256=a1b2c3d4e5f6... )>' },
      { type: 'blank', text: '' },
      { type: 'comment', text: '// API keys — classified' },
      { type: 'sep-stored', text: '// <( STORED api_key ct sha3-256=f7e8d9c0b1a2... )>' },
    ]
  }
})
</script>

<template>
  <div class="ept-demo">
    <div class="demo-controls">
      <button
        v-for="(info, key) in states"
        :key="key"
        @click="state = key as State"
        :class="['demo-btn', { active: state === key }]"
      >
        {{ info.label }}
      </button>
    </div>
    <div class="demo-editor">
      <div class="demo-tabs">
        <span class="dot dot-red"></span>
        <span class="dot dot-amber"></span>
        <span class="dot dot-green"></span>
        <span class="filename">config.rs</span>
      </div>
      <div class="demo-code">
        <div
          v-for="(line, i) in lines"
          :key="i"
          :class="['code-line', line.type]"
        >
          <span class="line-num">{{ i + 1 }}</span>
          <span class="line-text">{{ line.text || '&nbsp;' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ept-demo {
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 20px 60px -20px rgba(10, 22, 34, 0.4);
}

.demo-controls {
  display: flex;
  gap: 4px;
  padding: 8px;
  background: #0d1b2a;
}

.demo-btn {
  flex: 1;
  padding: 10px 16px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: #6b8499;
  font-size: 0.8125rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.demo-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #9ab0c0;
}

.demo-btn.active {
  background: #2dd4bf;
  color: #0d1b2a;
}

.demo-editor {
  background: #0a1622;
}

.demo-tabs {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.dot { width: 12px; height: 12px; border-radius: 50%; }
.dot-red { background: #dc4a3d; }
.dot-amber { background: #d4a017; }
.dot-green { background: #2dd4bf; }

.filename {
  margin-left: 8px;
  font-size: 0.75rem;
  color: #4a6378;
  font-family: 'JetBrains Mono', monospace;
}

.demo-code {
  padding: 16px 0;
  min-height: 280px;
}

.code-line {
  display: flex;
  padding: 0 16px;
  font-size: 0.8125rem;
  line-height: 1.8;
  font-family: 'JetBrains Mono', monospace;
  transition: background 0.3s ease;
}

.line-num {
  width: 32px;
  text-align: right;
  margin-right: 16px;
  color: #2a3f52;
  user-select: none;
  flex-shrink: 0;
}

.line-text { white-space: pre; }

.comment { color: #4a6378; }
.plain { color: #d4dae0; }
.blank { height: 1.8em; }

.sep { color: #2dd4bf; font-weight: 500; }
.sep-encrypted { color: #d4a017; font-weight: 500; }
.sep-stored { color: #b083d1; font-weight: 500; }

.cipher { color: #5a7085; }

.code-line:hover {
  background: rgba(255, 255, 255, 0.02);
}
</style>
