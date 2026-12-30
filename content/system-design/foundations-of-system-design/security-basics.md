---
title: Security basics
reviewed: 2026-12-30
reviewEveryMonths: 6
---

## Why every public server gets attacked
The moment you put a server on the public internet, **automated programs start probing it**, often within minutes. They are not aiming at you. They are trying every address on the internet, looking for any machine that is easy to break into.

### Think of someone trying every door in a city

Imagine a person who walks down every street in a huge city and tries the handle of every door. They do not know who lives there and do not care. They only want the doors that are unlocked. If your door is locked, they move on. If it is open, they walk in.

That person is not a person but a program, and it can try millions of doors per day. Your server's address is one more door.

### Why it happens

- **Scanning the whole internet is cheap.** Tools can check the entire range of public addresses for open services in a short time. Attackers run them all day.
- **Attacks are automated.** Bots try common weaknesses on everything they find, with no human involved.
- **Every machine has value to an attacker,** even a small one with no important data. It can be used to:
  - mine cryptocurrency using your CPU,
  - send spam or attack other sites (becoming part of a *botnet*),
  - store or relay illegal content,
  - hold your data for ransom (*ransomware*),
  - steal data, credentials or API keys found on the machine,
  - or be a stepping stone into a bigger network.
- **Nobody needs to know your site.** "I am too small to be a target" is not true. The scanners do not check how famous you are.

### What they look for

- **Open management ports** such as SSH (22) or remote desktop, with **weak or default passwords**. They try thousands of common username and password pairs.
- **Databases and caches open to the whole internet,** such as MongoDB, Redis, PostgreSQL or Elasticsearch, often with no password.
- **Admin pages** and common paths (`/admin`, `/phpmyadmin`, `/.env`, `/.git`).
- **Outdated software** with a known, published vulnerability.
- **Misconfigured cloud storage** that anyone can read or write.
- **Exposed secrets** such as keys in public code repositories or in files left on the server.

### You can see it for yourself

On a Linux server that allows SSH logins, look at the log of failed logins:

```text
sudo journalctl -u ssh | grep "Failed password" | tail      # newer systems, such as Debian 12
sudo grep "Failed password" /var/log/auth.log | tail        # systems that still write a log file
```

On some systems the service is called `sshd` and not `ssh`.

On a fresh public server, it is common to see failed attempts from many different addresses, trying names like `root`, `admin`, `ubuntu` and `test`. They start surprisingly soon after the server is created.

### The basics that stop most attacks

Because the attacks are mass-produced, **a few basic habits block most of them**:

1. **Keep software updated.** Patches close known holes. Most attacks use holes that were already fixed.
2. **Open only what you need.** Use a firewall or security group that allows just the ports your application uses (usually 80 and 443). Close everything else.
3. **Never expose a database to the internet.** Keep it on a private network, reachable only by your application servers.
4. **Use SSH keys instead of passwords,** and disable password login and direct root login.
5. **Use strong, unique passwords and multi-factor authentication** on every admin account and cloud console.
6. **Give least privilege.** Each person and program gets only the access it needs.
7. **Use HTTPS (TLS)** so data in transit is encrypted.
8. **Never store your users' passwords as they are.** Store only a slow, salted **hash**, made with Argon2id or bcrypt. If the database is stolen, the real passwords are still hard to find.
9. **Keep secrets out of code.** Use environment variables or a secrets manager, and never commit them.
10. **Limit login attempts** (rate limiting, or tools that temporarily block addresses with many failures).
11. **Log and monitor.** Know when something unusual happens, and alert on it.
12. **Keep backups** (see *Backup strategy* in *Backup and archival*), so the worst case is an inconvenience.

### Defence in depth

No single protection is perfect, so stack several. If the firewall misses something, the strong password still holds. If the password is guessed, the multi-factor code stops it. If an attacker gets in, least privilege limits the damage, and backups let you recover. Each layer makes success harder.

### Common mistakes

- **"Nobody will find my server."** They will, usually within minutes.
- **Leaving default credentials** on a database, admin panel or device.
- **Opening a port "just for testing"** and forgetting to close it.
- **Putting keys in code** that is pushed to a public repository.
- **Never updating,** because "it works".
- **Having no logs,** so a break-in goes unnoticed for months.

### Check yourself

You launch a small side-project server with SSH password login enabled and a database port open to the internet. Name two changes you would make first.

**Answer:** **Close the database port** to the internet, so only your own application can reach it. And **turn off password login for SSH** and use keys. After that, install the updates and check that no default password is left.

## Safe file uploads
Letting users upload files, such as profile photos, documents or videos, is one of the riskiest features a system can have. A **safe upload** design assumes every file is hostile until proven otherwise, and **never runs or trusts it**.

### Think of a parcel at a reception desk

A reception desk accepts parcels from strangers. A careful receptionist does not trust the label on the outside. They check the size, scan the contents, put it in a separate room, and never open it in the middle of the office. An upload feature should treat files like those parcels.

### What can go wrong

- **A disguised file.** An attacker renames a harmful script or program to `photo.png`. The *extension* says image, but the *contents* are something else.
- **A file that gets executed.** If the server stores it in a place where it can run (for example, in a web folder that runs scripts), the attacker can take control of your server. This is called a **web shell**.
- **Malware** that infects other users who download the file, or your own machines.
- **A huge file** (or many files) that fills the disk or memory and takes the system down.
- **A malicious filename,** such as `../../config` (a *path traversal* attack), trying to write outside the upload folder.
- **A wrong content type** that makes a browser treat a file as a page or script, enabling attacks on other users (cross-site scripting).
- **A compressed bomb:** a small file that expands into gigabytes.

### Check the contents, not just the name

Extensions and the `Content-Type` sent by the browser are chosen by the uploader, so they can be faked. A more reliable check is the file's **signature**, also called **magic bytes**: the first few bytes of many file formats are fixed.

| Format | Starts with (hex) |
| --- | --- |
| PNG | `89 50 4E 47 0D 0A 1A 0A` |
| JPEG | `FF D8 FF` |
| PDF | `25 50 44 46 2D` (the text `%PDF-`) |

```js
function detectType(buf) {
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpeg";
  if (buf.length >= 5 && buf.subarray(0, 5).toString("latin1") === "%PDF-") return "pdf";
  return "unknown";
}

function acceptUpload(filename, buf) {
  const claimed = filename.split(".").pop().toLowerCase();
  const real = detectType(buf);
  const allowed = ["png", "jpeg", "pdf"];
  if (!allowed.includes(real)) return `rejected: not an allowed file type (${real})`;
  if (claimed === "jpg" && real === "jpeg") return "accepted";
  if (claimed !== real) return `rejected: name says .${claimed} but contents are ${real}`;
  return "accepted";
}

const realPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const fakePng = Buffer.from("<script>alert(1)</script>");
const photo   = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0]);

console.log(acceptUpload("avatar.png", realPng));   // accepted
console.log(acceptUpload("avatar.png", fakePng));   // rejected: not an allowed file type (unknown)
console.log(acceptUpload("holiday.jpg", photo));    // accepted
console.log(acceptUpload("holiday.png", photo));    // rejected: name says .png but contents are jpeg
```

It prints:

```text
accepted
rejected: not an allowed file type (unknown)
accepted
rejected: name says .png but contents are jpeg
```

The disguised file is caught even though its name looks harmless. This check is a **good layer**, but not enough alone, since a cleverly built file can start with valid image bytes and still contain something harmful. So combine it with the other defences below.

### A safe upload checklist

1. **Require login** and apply **rate limits**, so strangers cannot flood you with uploads.
2. **Allow-list file types.** Accept only the formats you need (for example, PNG, JPEG, PDF) and reject everything else. Do not try to list the bad ones.
3. **Check the signature,** not just the extension or the declared content type.
4. **Limit the size,** both per file and in total per user, and stop reading the upload once the limit is exceeded.
5. **Never use the user's filename** for storage. Generate a random name (such as a UUID) and keep the original name, cleaned, only as a label in your database.
6. **Store files outside the web root,** or better, in separate **object storage** (such as Amazon S3), and make sure nothing in that location can be executed.
7. **Scan for malware** with an antivirus engine for file types that matter.
8. **Re-process images.** Re-encoding an image (resizing or converting it) with a trusted library removes hidden payloads and unwanted data in it.
9. **Serve files safely.** Send the correct `Content-Type`, add `X-Content-Type-Options: nosniff`, and use `Content-Disposition: attachment` for files that should download rather than display. Prefer a separate domain for user content, so a malicious file cannot act as part of your main site.
10. **Keep files private by default,** with checks on who can download what.
11. **Log uploads,** and watch for odd behaviour.

### Design tip: let the storage take the strain

A common pattern is to let the browser upload **directly to object storage** using a short-lived, signed upload link that your server creates. Your own servers never handle the heavy file data, so a flood of uploads cannot overload them, and the files land in a place that cannot run code. After the upload, a background job (via a queue) can scan and process the file before it is made available.

### Common mistakes

- **Trusting the extension or `Content-Type`.**
- **Saving under the original filename,** allowing overwrites and path tricks.
- **Storing uploads in the same folder the web server runs code from.**
- **No size limits.**
- **Serving user files from your main domain** without safe headers.
- **Believing "it is only an image upload, so it is safe".** Images have been used to attack servers and users.

### Check yourself

A user uploads `report.pdf`, but the first bytes of the file are `4D 5A`, which is the start of a Windows program. What should your server do, and which checklist item caught it?

**Answer:** **Reject the file** and log the attempt. The name says PDF, but the contents are a program. The check of the **signature** (item 3 on the checklist) caught it. Do not try to repair or rename the file.
