# Multipart Form-Data Usage Examples

## Fitur Lengkap Upload File dengan Custom HTML & Template Data

### 1. Upload File dengan Custom HTML Template

```bash
curl -X POST http://localhost:3000/api/email/send \
  -F "to=user1@example.com,user2@example.com" \
  -F "subject=Welcome Email" \
  -F "from=welcome@mycompany.com" \
  -F "fromName=Welcome Team" \
  -F "customHtml=<h1>Hello {{name}}</h1><p>Welcome to {{appName}}!</p>" \
  -F 'templateData={"name":"John Doe","appName":"My Application"}' \
  -F "attachments=@/path/to/document.pdf" \
  -F "attachments=@/path/to/image.png"
```

### 2. Upload File dengan Template Name

```bash
curl -X POST http://localhost:3000/api/email/send \
  -F "to=user@example.com" \
  -F "subject=Welcome to Our Platform" \
  -F "from=support@mycompany.com" \
  -F "fromName=Support Team" \
  -F "templateName=welcome" \
  -F 'templateData={"title":"Welcome!","name":"John Doe","message":"Thank you for joining!"}' \
  -F "attachments=@/path/to/welcome-guide.pdf"
```

### 3. Upload File dengan Plain Text (Simple)

```bash
curl -X POST http://localhost:3000/api/email/send \
  -F "to=user@example.com" \
  -F "subject=Document Attached" \
  -F "text=Please find the attached documents" \
  -F "attachments=@/path/to/file1.pdf" \
  -F "attachments=@/path/to/file2.docx"
```

### 4. Async Upload File dengan Custom HTML

```bash
curl -X POST http://localhost:3000/api/email/send-async \
  -F "to=user@example.com" \
  -F "subject=Invoice for December" \
  -F "from=billing@mycompany.com" \
  -F "fromName=Billing Department" \
  -F "customHtml=<h1>Invoice for {{month}}</h1><p>Amount: {{amount}}</p>" \
  -F 'templateData={"month":"December","amount":"$500"}' \
  -F "attachments=@/path/to/invoice.pdf"
```

## Field Descriptions

| Field          | Type   | Required | Description                                                              |
| -------------- | ------ | -------- | ------------------------------------------------------------------------ |
| `to`           | string | Yes      | Email penerima (bisa multiple: "email1@test.com,email2@test.com")        |
| `subject`      | string | Yes      | Subjek email                                                             |
| `text`         | string | No       | Plain text email body (opsional jika ada customHtml)                     |
| `from`         | string | No       | Custom sender email (default: configured SMTP user)                      |
| `fromName`     | string | No       | Custom sender name (misal: "Welcome Team")                               |
| `customHtml`   | string | No       | Custom HTML dengan Handlebars support (misal: `<h1>Hello {{name}}</h1>`) |
| `templateData` | string | No       | JSON string untuk template variables (misal: `{"name":"John"}`)          |
| `templateName` | string | No       | Nama template predefined (alternatif dari customHtml)                    |
| `attachments`  | file[] | No       | File attachment (bisa multiple dengan `-F` berulang)                     |

## Important Notes

1. **templateData Format**: Harus berupa JSON string yang valid ketika menggunakan multipart/form-data:

   ```bash
   -F 'templateData={"name":"John","appName":"MyApp"}'
   ```

2. **Multiple Recipients**: Gunakan comma-separated atau JSON array string:

   ```bash
   -F "to=user1@example.com,user2@example.com"
   # atau
   -F 'to=["user1@example.com","user2@example.com"]'
   ```

3. **Multiple Attachments**: Gunakan `-F "attachments=@file"` berulang kali:

   ```bash
   -F "attachments=@file1.pdf" \
   -F "attachments=@file2.png" \
   -F "attachments=@file3.docx"
   ```

4. **Custom HTML + Attachments**: Bisa digabungkan untuk email yang rich dengan file:
   ```bash
   -F "customHtml=<div><h1>{{title}}</h1><p>{{message}}</p></div>" \
   -F 'templateData={"title":"Report","message":"See attached"}' \
   -F "attachments=@report.pdf"
   ```

## Comparison: Multipart vs JSON

### Multipart Form-Data (File Upload)

✅ Bisa upload file langsung dari disk  
✅ Tidak perlu encode file ke base64  
✅ Lebih simple untuk attachment dari file

```bash
-F "attachments=@document.pdf"
```

### JSON Body (Base64)

✅ Bisa kirim dari aplikasi tanpa file system  
✅ Bisa generate attachment on-the-fly  
✅ Lebih flexible untuk API integration

```json
{
  "attachments": [
    {
      "filename": "document.pdf",
      "content": "JVBERi0xLjQKJeLjz9MK...",
      "contentType": "application/pdf"
    }
  ]
}
```

## Testing di Swagger UI

1. Buka http://localhost:3000/api-docs
2. Pilih endpoint `/api/email/send` atau `/api/email/send-async`
3. Click **"Try it out"**
4. Pilih tab **"multipart/form-data"**
5. Isi semua field yang dibutuhkan:
   - to: `user@example.com`
   - subject: `Test Email`
   - from: `custom@mycompany.com`
   - fromName: `Custom Sender`
   - customHtml: `<h1>Hello {{name}}</h1>`
   - templateData: `{"name":"John"}`
6. Upload file di field **attachments**
7. Click **"Execute"**

Sekarang fitur upload file sudah **lengkap** seperti JSON body! 🎉
