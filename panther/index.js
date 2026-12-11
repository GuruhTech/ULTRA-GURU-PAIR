const fs = require('fs');

function pantherId(num = 4) {
    let result = "";
    const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    for (let i = 0; i < num; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
}

function generateRandomCode() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

async function removeFile(FilePath) {
    if (!fs.existsSync(FilePath)) return false;
    await fs.promises.rm(FilePath, { recursive: true, force: true });
    return true;
}

const safeGroupAcceptInvite = async (Panther, groupJid) => {
    if (!groupJid) return false;
    try {
        await Panther.groupAcceptInvite(groupJid);
        return true;
    } catch (error) {
        switch (error.data) {
            case 409: console.log(`Already in group: ${groupJid}`); break;
            case 400: console.log(`Invalid invite code for group: ${groupJid}`); break;
            case 403: console.log(`No permission to join group: ${groupJid}`); break;
            default:  console.error(`Group join failed for ${groupJid}:`, error.message);
        }
        return false;
    }
};

// "Connected" message with the links as tappable buttons instead of raw URLs.
// Falls back to a plain-text message if button sending fails.
async function sendConnectedMessage(sock, jid, { repo, channel, host, footer, bot }) {
    const connectedTime = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    const body = bot === 'panther'
        ? `╭━━━━❲〘  *BLACK PANTHER* 〙❳━━━━╮
> ╭────━❮ 𝐂𝐎𝐍𝐍𝐄𝐂𝐓𝐄𝐃 ❯━────
> ├⊷ Status   ⟶  *Online ✓*
> ├⊷ Mode     ⟶  *PRIVATE*
> ├⊷ Prefix   ⟶  *.*
> ├⊷ Commands ⟶  *390*
> ├⊷ Time     ⟶  *${connectedTime}*
> ╰━
╰──────━❮    ❖    ❯━──────╯`
        : `ULTRA GURU
> ╭•─⛓ *ULTRA GURU · CONNECTED* ⛓─•╮
> ⛓ ▣ 👋 Welcome to *ULTRA GURU*!
> ⛓ ▣ ✨ Status · *Connected*
> ⛓ ▣ 🔧 Mode · *public*
> ⛓ ▣ 🔑 Prefix · *.*
> ⛓ ▣ 📦 Commands · *443*
> ⛓ ▣ 🕒 Time · *${connectedTime}*
> ╰•─⛓━━━━━━━━━━⛓─•╯`;
    const url = (text, link) => ({
        name: 'cta_url',
        buttonParamsJson: JSON.stringify({ display_text: text, url: link, merchant_url: link })
    });
    const buttons = [];
    if (repo) buttons.push(url('⚡ GitHub', repo));
    if (channel) buttons.push(url('📢 WhatsApp Channel', channel));
    if (host) buttons.push(url('🌐 Website', host));

    try {
        const { sendButtons } = require('gifted-btns');
        await sendButtons(sock, jid, { text: body, footer: footer || '', buttons });
    } catch (err) {
        console.error('Button message failed, sending plain text:', err.message);
        const links = [repo && `Repo: ${repo}`, channel && `Channel: ${channel}`, host && `Host: ${host}`].filter(Boolean).join('\n');
        await sock.sendMessage(jid, { text: `${body}\n\n${links}\n\n${footer || ''}` });
    }
}

module.exports = { pantherId, removeFile, generateRandomCode, safeGroupAcceptInvite, sendConnectedMessage };
