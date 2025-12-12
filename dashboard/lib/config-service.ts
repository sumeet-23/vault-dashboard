import fs from 'fs';
import path from 'path';

// Define paths relative to the dashboard directory (where this code runs)
// process.cwd() in Next.js API routes usually points to the project root
const VAULT_PATH = path.resolve(process.cwd(), '../vault/secrets/secret/show/pipelines/shield/operations/ops.config.properties');
const METADATA_PATH = path.resolve(process.cwd(), '../metadata/ops.config.metadata.json');

export interface ConfigItem {
  key: string;
  value: string;
  description: string;
}

export const getConfigs = (): ConfigItem[] => {
  if (!fs.existsSync(VAULT_PATH)) {
    console.error(`Vault file not found at ${VAULT_PATH}`);
    return [];
  }
  const content = fs.readFileSync(VAULT_PATH, 'utf-8');
  
  let metadata: Record<string, string> = {};
  if (fs.existsSync(METADATA_PATH)) {
    try {
      metadata = JSON.parse(fs.readFileSync(METADATA_PATH, 'utf-8'));
    } catch (e) {
      console.error("Failed to read metadata", e);
    }
  }

  const lines = content.split('\n');
  const configs: ConfigItem[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    
    const idx = trimmed.indexOf('=');
    if (idx !== -1) {
      const key = trimmed.substring(0, idx).trim();
      const value = trimmed.substring(idx + 1).trim();
      configs.push({
        key,
        value,
        description: metadata[key] || ''
      });
    }
  }
  return configs;
};

export const updateConfig = (key: string, value: string, description: string) => {
  // Update Properties
  if (!fs.existsSync(VAULT_PATH)) throw new Error("Vault file not found");
  
  let content = fs.readFileSync(VAULT_PATH, 'utf-8');
  const lines = content.split('\n');
  let found = false;
  const newLines = lines.map(line => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('#') && trimmed.startsWith(key + '=')) {
      found = true;
      return `${key}=${value}`;
    }
    return line;
  });

  if (!found) {
    // If not found, add it. (Where? End of file?)
    // Maybe check if file ends with newline
    const lastLine = newLines[newLines.length - 1];
    if (lastLine !== '') newLines.push('');
    newLines.push(`${key}=${value}`);
  }

  fs.writeFileSync(VAULT_PATH, newLines.join('\n'));

  // Update Metadata
  let metadata: Record<string, string> = {};
  if (fs.existsSync(METADATA_PATH)) {
     try {
      metadata = JSON.parse(fs.readFileSync(METADATA_PATH, 'utf-8'));
    } catch {}
  }
  
  if (description) {
      metadata[key] = description;
  } else {
      delete metadata[key];
  }
  
  // Ensure metadata dir exists
  const metaDir = path.dirname(METADATA_PATH);
  if (!fs.existsSync(metaDir)) {
      fs.mkdirSync(metaDir, { recursive: true });
  }

  fs.writeFileSync(METADATA_PATH, JSON.stringify(metadata, null, 2));
};

export const bulkUpdate = (refId: string, newId: string) => {
    if (!fs.existsSync(VAULT_PATH)) throw new Error("Vault file not found");
    
    let content = fs.readFileSync(VAULT_PATH, 'utf-8');
    const lines = content.split('\n');
    let updates = 0;
    
    const newLines = lines.map(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return line;
        
        const idx = trimmed.indexOf('=');
        if (idx === -1) return line;
        
        const key = trimmed.substring(0, idx).trim();
        const value = trimmed.substring(idx + 1).trim();
        
        // Logic: Split by comma, check exact match
        const parts = value.split(',').map(s => s.trim());
        
        // "Bulk Update Logic: yes but A should exact match then only add B"
        if (parts.includes(refId)) {
            if (!parts.includes(newId)) {
                parts.push(newId);
                updates++;
                return `${key}=${parts.join(',')}`;
            }
        }
        return line;
    });
    
    if (updates > 0) {
        fs.writeFileSync(VAULT_PATH, newLines.join('\n'));
    }
    return updates;
};
