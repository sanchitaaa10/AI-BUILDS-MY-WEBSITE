<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('website_themes', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique(); // modern-business, minimal-elegant, creative-professional
            $table->string('name');
            $table->text('description')->nullable();
            $table->json('color_palette');
            $table->json('typography');
            $table->timestamps();
        });

        Schema::create('websites', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('theme_slug')->default('modern-business');
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('status')->default('draft'); // draft, published, archived
            $table->json('navigation')->nullable();
            $table->json('seo_metadata')->nullable(); // title, description, og_image, keywords
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'status']);
            $table->index('slug');
        });

        Schema::create('website_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('website_id')->constrained()->cascadeOnDelete();
            $table->string('section_id'); // e.g. hero-1, about-1, services-1
            $table->string('section_type'); // hero, about, services, products, features, gallery, pricing, testimonials, faq, contact, location, footer
            $table->string('heading')->nullable();
            $table->string('subheading')->nullable();
            $table->longText('content')->nullable();
            $table->json('cta')->nullable(); // label, url, action
            $table->json('media')->nullable(); // images, icons, video
            $table->json('items')->nullable(); // e.g. service cards, price list, faq items
            $table->json('design_config')->nullable(); // colors, alignment, layout style
            $table->json('source_citations')->nullable(); // which verified source supported this section
            $table->integer('order_index')->default(0);
            $table->boolean('is_visible')->default(true);
            $table->timestamps();

            $table->index(['website_id', 'order_index']);
        });

        Schema::create('website_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('website_id')->constrained()->cascadeOnDelete();
            $table->integer('version_number');
            $table->string('change_summary'); // Initial generation, User edited hero, AI regenerated services, Published v1
            $table->json('snapshot_data'); // Complete website and sections snapshot
            $table->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('ai_generation_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->foreignId('website_id')->nullable()->constrained()->nullOnDelete();
            $table->string('prompt_type'); // full_website, section_regeneration, identity_resolution
            $table->longText('prompt_sent');
            $table->longText('response_received')->nullable();
            $table->string('status'); // success, failed, timeout, rate_limited
            $table->text('error_message')->nullable();
            $table->integer('tokens_used')->default(0);
            $table->timestamps();
        });

        Schema::create('publishing_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('website_id')->constrained()->cascadeOnDelete();
            $table->string('action'); // publish, unpublish, domain_change
            $table->string('public_url');
            $table->foreignId('performed_by')->constrained('users');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('publishing_logs');
        Schema::dropIfExists('ai_generation_logs');
        Schema::dropIfExists('website_versions');
        Schema::dropIfExists('website_sections');
        Schema::dropIfExists('websites');
        Schema::dropIfExists('website_themes');
    }
};
