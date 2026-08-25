import { Module, OnModuleInit } from '@nestjs/common';
import { RecordModule } from './domains/record/record.module';
import { SchemaModule } from './domains/schema/schema.module';
import { PluginRegistry } from '@smartoffice/plugin-system';

@Module({
  imports: [RecordModule, SchemaModule],
})
export class AppModule implements OnModuleInit {
  onModuleInit() {
    // Register demo plugins to showcase error bulkheading & hook execution
    const pluginRegistry = PluginRegistry.getInstance();

    pluginRegistry.registerHook('ON_RECORD_CREATED', 'audit-logger-plugin', (ctx) => {
      console.log(`[Plugin: audit-logger-plugin] Record created event captured: ID ${ctx.payload.id} for tenant ${ctx.tenantId}`);
    });

    pluginRegistry.registerHook('ON_RECORD_CREATED', 'failing-third-party-plugin', (ctx) => {
      // Intentionally throw an exception to demonstrate Law 1 (Bulkhead error isolation)
      throw new Error('Simulated third-party plugin crash!');
    });
  }
}
