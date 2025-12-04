const {
    Client,
    GatewayIntentBits,
    EmbedBuilder,
    Partials
} = require("discord.js");

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildInvites
    ],
    partials: [Partials.GuildMember]
});

const invitesCache = new Map();

// שליפת ההזמנות הקיימות לכל שרת
client.on("ready", async () => {
    console.log(`Bot logged in as ${client.user.tag}`);
    
    client.guilds.cache.forEach(async guild => {
        const invites = await guild.invites.fetch().catch(() => {});
        if (invites) {
            invitesCache.set(guild.id, invites);
        }
    });
});

// אירוע הצטרפות
client.on("guildMemberAdd", async (member) => {
    const channel = member.guild.channels.cache.find(c => c.name === "ברוכים-הבאים");
    if (!channel) return;

    // בדיקה איזו הזמנה שימשה
    const newInvites = await member.guild.invites.fetch().catch(() => {});
    const oldInvites = invitesCache.get(member.guild.id);

    const usedInvite = newInvites.find(inv => {
        const old = oldInvites.get(inv.code);
        return old && inv.uses > old.uses;
    });

    // עדכון קאש
    invitesCache.set(member.guild.id, newInvites);

    // פרטי הזמנה
    let inviteInfo = "לא נמצא מידע על הזמנה 😢";
    if (usedInvite) {
        inviteInfo =
            `📨 **קוד הזמנה:** ${usedInvite.code}\n` +
            `👤 **נוצר ע״י:** <@${usedInvite.inviter.id}>\n` +
            `🔢 **שימושים:** ${usedInvite.uses}`;
    }

    const embed = new EmbedBuilder()
        .setTitle("👋 ברוך הבא לשרת!")
        .setDescription(`הצטרף אלינו עכשיו <@${member.id}> 🎉`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .addFields(
            {
                name: "⏰ נכנסת בתאריך",
                value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`,
                inline: false
            },
            {
                name: "📨 פרטי הזמנה",
                value: inviteInfo,
                inline: false
            },
            {
                name: "🏙️ שם השרת",
                value: `${member.guild.name}`,
                inline: false
            }
        )
        .setColor("#2b2d31")
        .setFooter({ text: `${member.guild.name}` });

    channel.send({
        content: `ברוך הבא <@${member.id}>! 👋`,
        embeds: [embed]
    });
});

client.login("MTQ0NjIwMDA1OTQwNTQwMjIwMw.GUVqPL.YKXAmA0gj5JiUKcT-6VvaaJ6D1kBZDIMXvPjXE");