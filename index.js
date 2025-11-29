import express from "express";
import bodyParser from "body-parser";
import * as rbx from "noblox.js";
import dotenv from "dotenv";
import roles from "./roles.json" assert { type: "json" };

dotenv.config();
const app = express();
app.use(bodyParser.json());

(async () => {
  try {
    await rbx.setCookie(process.env.ROBLOX_COOKIE);
    console.log("Roblox login successful.");
  } catch (err) {
    console.log("Roblox login failed:", err);
  }
})();

const GROUP_ID = Number(process.env.GROUP_ID);

// POST endpoint for Roblox chat commands
app.post("/rank", async (req, res) => {
  if (req.headers.authorization !== process.env.API_KEY)
    return res.status(403).send("Forbidden");

  const { command, username, roleName } = req.body;

  try {
    const userId = await rbx.getIdFromUsername(username);

    if (command === "promote") {
      const result = await rbx.promote(GROUP_ID, userId);
      return res.send(`Promoted ${username} → ${result.newRole.name}`);
    }

    if (command === "demote") {
      const result = await rbx.demote(GROUP_ID, userId);
      return res.send(`Demoted ${username} → ${result.newRole.name}`);
    }

    if (command === "setrank") {
      const rankId = roles[roleName];
      if (!rankId) return res.send(`Role '${roleName}' not found in roles.json.`);

      await rbx.setRank(GROUP_ID, userId, rankId);
      return res.send(`Set ${username} to ${roleName} (${rankId})`);
    }

    res.send("Unknown command");
  } catch (err) {
    res.send("Error: " + err);
  }
});

app.listen(3000, () => console.log("RankBot server running on port 3000"));