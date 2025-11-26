import Handlebars from "handlebars";
import fs from "fs/promises";
import path from "path";

class TemplateService {
  private templatesPath: string;
  private compiledTemplates: Map<string, HandlebarsTemplateDelegate>;

  constructor() {
    this.templatesPath = path.join(__dirname, "../../templates");
    this.compiledTemplates = new Map();
  }

  /**
   * Compile dan render template dengan data
   */
  async renderTemplate(
    templateName: string,
    data: Record<string, any>
  ): Promise<string> {
    try {
      // Cek apakah template sudah di-compile
      if (!this.compiledTemplates.has(templateName)) {
        await this.loadTemplate(templateName);
      }

      const template = this.compiledTemplates.get(templateName);
      if (!template) {
        throw new Error(`Template ${templateName} not found`);
      }

      return template(data);
    } catch (error) {
      throw new Error(
        `Error rendering template: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Load template dari file
   */
  private async loadTemplate(templateName: string): Promise<void> {
    try {
      const templatePath = path.join(this.templatesPath, `${templateName}.hbs`);
      const templateContent = await fs.readFile(templatePath, "utf-8");
      const compiled = Handlebars.compile(templateContent);
      this.compiledTemplates.set(templateName, compiled);
    } catch (error) {
      throw new Error(
        `Error loading template ${templateName}: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Render custom HTML dengan Handlebars
   */
  renderCustomTemplate(htmlString: string, data: Record<string, any>): string {
    try {
      const template = Handlebars.compile(htmlString);
      return template(data);
    } catch (error) {
      throw new Error(
        `Error rendering custom template: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  /**
   * Register Handlebars helpers
   */
  registerHelpers(): void {
    // Helper untuk format tanggal
    Handlebars.registerHelper("formatDate", (date: Date) => {
      return new Date(date).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    });

    // Helper untuk uppercase
    Handlebars.registerHelper("uppercase", (str: string) => {
      return str ? str.toUpperCase() : "";
    });

    // Helper untuk lowercase
    Handlebars.registerHelper("lowercase", (str: string) => {
      return str ? str.toLowerCase() : "";
    });

    // Helper untuk kondisi
    Handlebars.registerHelper("ifEquals", function (arg1, arg2, options) {
      // @ts-ignore
      return arg1 === arg2 ? options.fn(this) : options.inverse(this);
    });
  }

  /**
   * Clear compiled templates cache
   */
  clearCache(): void {
    this.compiledTemplates.clear();
  }
}

export default new TemplateService();
