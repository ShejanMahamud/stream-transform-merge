import crypto from "crypto";
import net from "node:net";

const DATA_SERVER_PORT = 3032;
const CLIENT_SERVER_PORT = 3031;
const HOST = "0.0.0.0";
const clients = new Set();
const mapByHash = new Map();
let buffer = "";
const hashCount = new Map();

const server = net.createServer((conn) => {
  console.log("client connected:", conn.remoteAddress);
  clients.add(conn);

  conn.on("close", () => {
    console.log("Client disconnected");
    clients.delete(conn);
  });
  conn.on("error", () => clients.delete(conn));
});

const dataServer = net.createConnection(
  { port: DATA_SERVER_PORT, host: HOST },
  () => {
    console.log("Connected to data server!");
    dataServer.write("Hello!\n");
  }
);

dataServer.on("data", (data) => {
  buffer += data.toString("utf-8");

  const lines = buffer.split("\n");

  buffer = lines.pop();

  for (const line of lines) {
    if (!line.trim()) continue;
    if (line.startsWith("{") || line.startsWith("[")) {
      try {
        const item = JSON.parse(line);

        let hash;
        if (item.type === "shop") {
          hash = crypto
            .createHash("md5")
            .update(JSON.stringify(item.data))
            .digest("hex");
          item.data.hash = hash;
        } else {
          hash = item.data.hash;
        }

        if(!mapByHash.has(hash)){
            mapByHash.set(hash, {
                shop: null,
                image: null,
                location: null,
            })
        }
        const entry = mapByHash.get(hash)
        entry[item.type] = item.data

        const count = (hashCount.get(hash) || 0) + 1
        hashCount.set(hash,count)

        if(hashCount.get(hash) === 3) {
            const merged = {
                ...entry.shop,
                ...entry.image,
                ...entry.location
            }
            const jsonStr = JSON.stringify(merged) + "\n";
        for (const client of clients) {
          client.write(jsonStr);
        }
            mapByHash.delete(hash)
        }
      } catch (err) {
        console.error("Invalid JSON:", err.message, line);
      }
    }
  }
});

server.on("error", (err) => console.error("Server error:", err.message));

dataServer.on("error", (err) => {
  console.log("Connection error:", err.message);
});

server.listen(CLIENT_SERVER_PORT, () => {
  console.log(`STARTED SERVER 0.0.0.0:${CLIENT_SERVER_PORT}`);
});
