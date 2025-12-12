import fs from 'fs';
import path from 'path';

// Base Vault Root
const VAULT_ROOT = path.resolve(process.cwd(), '../vault/secrets/secret/show');
const METADATA_ROOT = path.resolve(process.cwd(), '../metadata');

export interface ConfigItem {
    key: string;
    value: string;
    description: string;
}

const getPaths = (relativePath: string) => {
    const safePath = relativePath.replace(/\.\./g, '');
    const fullPath = path.join(VAULT_ROOT, safePath);
    const metaPath = path.join(METADATA_ROOT, safePath.replace('.properties', '.metadata.json'));

    if (!fullPath.startsWith(VAULT_ROOT)) {
        throw new Error("Invalid path");
    }
    return { fullPath, metaPath };
}

export const listFiles = (relativePath: string) => {
    const { fullPath } = getPaths(relativePath);
    if (!fs.existsSync(fullPath)) return [];

    const items = fs.readdirSync(fullPath, { withFileTypes: true });
    return items.map(item => ({
        name: item.name,
        isDirectory: item.isDirectory(),
        path: path.join(relativePath, item.name)
    }));
};

export const getConfigs = (relativePath: string): ConfigItem[] => {
    const { fullPath, metaPath } = getPaths(relativePath);
    if (!fs.existsSync(fullPath)) return [];
    const content = fs.readFileSync(fullPath, 'utf-8');
    let metadata: Record<string, string> = {};
    if (fs.existsSync(metaPath)) {
        try { metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8')); } catch (e) { }
    }
    const lines = content.split('\n');
    const configs: ConfigItem[] = [];
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const idx = trimmed.indexOf('=');
        if (idx !== -1) {
            configs.push({
                key: trimmed.substring(0, idx).trim(),
                value: trimmed.substring(idx + 1).trim(),
                description: metadata[trimmed.substring(0, idx).trim()] || ''
            });
        }
    }
    return configs;
};

export const updateConfig = (relativePath: string, key: string, value: string, description: string) => {
    const { fullPath, metaPath } = getPaths(relativePath);

    if (!fs.existsSync(fullPath)) throw new Error("Vault file not found");

    let content = fs.readFileSync(fullPath, 'utf-8');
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
        const lastLine = newLines[newLines.length - 1];
        if (lastLine !== '') newLines.push('');
        newLines.push(`${key}=${value}`);
    }

    fs.writeFileSync(fullPath, newLines.join('\n'));

    // Metadata update skipped for brevity in this snippet as it's unchanged logic
    let metadata: Record<string, string> = {};
    if (fs.existsSync(metaPath)) { try { metadata = JSON.parse(fs.readFileSync(metaPath, 'utf-8')); } catch { } }
    if (description) metadata[key] = description;
    else delete metadata[key];
    const metaDir = path.dirname(metaPath);
    if (!fs.existsSync(metaDir)) fs.mkdirSync(metaDir, { recursive: true });
    fs.writeFileSync(metaPath, JSON.stringify(metadata, null, 2));
};

export const bulkUpdate = (relativePath: string, refId: string, newId: string, preview = false) => {
    const { fullPath } = getPaths(relativePath);
    if (!fs.existsSync(fullPath)) throw new Error("Vault file not found");

    let content = fs.readFileSync(fullPath, 'utf-8');
    const lines = content.split('\n');
    let updates = 0;
    const changes: { key: string, original: string, new: string }[] = [];

    const newLines = lines.map(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return line;

        const idx = trimmed.indexOf('=');
        if (idx === -1) return line;

        const key = trimmed.substring(0, idx).trim();
        const value = trimmed.substring(idx + 1).trim();
        const parts = value.split(',').map(s => s.trim());

        if (parts.includes(refId)) {
            if (!parts.includes(newId)) {
                // Found a match to update
                const newValue = [...parts, newId].join(',');
                if (preview) {
                    changes.push({ key, original: value, new: newValue });
                } else {
                    updates++;
                }
                return `${key}=${newValue}`;
            }
        }
        return line;
    });

    if (!preview && updates > 0) {
        fs.writeFileSync(fullPath, newLines.join('\n'));
    }

    return { success: true, updates: preview ? changes.length : updates, changes };
};
