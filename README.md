# Backend Challenge - Stream Merge

A real-time streaming data processing challenge that demonstrates advanced stream merging, aggregation, and transformation techniques using Node.js.

## Challenge Overview

This project implements a streaming data processor that:

- Receives streaming JSON data from a data server
- Merges related items (shop, image, location) by hash correlation
- Performs real-time data transformation and validation
- Broadcasts complete merged objects to connected clients
- Handles high-throughput streaming with efficient memory management

## Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Data Server   │───▶│ Challenge Server │───▶│     Clients     │
│   (port 3032)   │    │   (port 3031)    │    │  (TCP clients)  │
│                 │    │                  │    │                 │
│ • Streams JSON  │    │ • Merges data    │    │ • Receives      │
│ • From data.json│    │ • By hash        │    │   merged items  │
│ • 100ms delay   │    │ • Real-time      │    │ • JSON objects  │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## Quick Start

### Prerequisites

- Node.js (v20+ recommended)
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd stream-transform-merge

# Install dependencies (if any)
npm install
```

### Running the Challenge

#### 1. Start the Data Server (Terminal 1)

```bash
npm run origin-server
```

This starts the data source server on port 3032 that streams JSON data from `data.json`.

#### 2. Start the Challenge Server (Terminal 2)

```bash
npm run start
```

This starts the stream processing server on port 3031 that connects to the data server and accepts client connections.

#### 3. Connect a Client (Terminal 3)

```bash
nc localhost 3031
```

Connect using netcat to receive the processed, merged data stream.

## 📊 Data Flow

### Input Data Format

The data server streams three types of JSON objects:

```json
// Shop data
{"type": "shop", "index": 35, "data": {"id": "shop_00036", "name": "Super Emporium 36", ...}}

// Image data
{"type": "image", "index": 35, "data": {"id": "img_00036", "url": "https://...", "hash": "abc123", ...}}

// Location data
{"type": "location", "index": 35, "data": {"lat": -67.016832, "long": -48.714961, "hash": "abc123", ...}}
```

### Processing Logic

1. **Hash Generation**: Shop data gets an MD5 hash generated from its content
2. **Correlation**: Items are grouped by matching hash values
3. **Merging**: When all three types (shop, image, location) are received for a hash, they're merged
4. **Broadcasting**: Complete merged objects are sent to all connected clients

### Output Format

```json
{
  "id": "shop_00036_1760608982490",
  "name": "Super Emporium 36",
  "address": "6639 Oak Ave, Riverside, 27983",
  "registeredAt": "2024-10-03T21:26:10.409Z",
  "hash": "193ea1386aa557cb7b580eb0c40eb4d5",
  "original_filename": "sign_36.jpeg",
  "url": "https://storage.example.com/images/gen_1760608982488_m57yo1.jpeg",
  "lat": -67.016832,
  "long": -48.714961,
  "geo_hash": "q8kn8r6xm"
}
```

For questions or improvements, feel free to open an issue or submit a pull request.
