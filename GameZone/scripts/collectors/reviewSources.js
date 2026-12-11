// Registered review sources. A record is accepted only if its `source` name is listed here and enabled,
// and its sourceUrl is https on one of the allowed hosts.
// If you already have this file, keep your existing entries and just add the TechPowerUp one.
module.exports = [
    {
        name: "TechPowerUp",
        enabled: true,
        allowedHosts: ["www.techpowerup.com", "techpowerup.com"]
    }
];
