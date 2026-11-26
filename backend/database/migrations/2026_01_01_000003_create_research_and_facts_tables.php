<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('research_sources', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->string('source_url')->nullable();
            $table->string('source_type'); // official_website, google_business, social_media, search_engine, document, owner_input
            $table->string('title')->nullable();
            $table->longText('retrieved_content')->nullable();
            $table->string('verification_status')->default('unverified'); // verified, unverified, blocked, restricted
            $table->timestamp('retrieved_at')->useCurrent();
            $table->timestamps();
        });

        Schema::create('business_facts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->string('fact_key'); // phone, email, address, opening_hours, service_item, price_item
            $table->text('fact_value');
            $table->string('confidence_level')->default('owner_provided'); // owner_provided, official_source, third_party, unverified
            $table->foreignId('source_id')->nullable()->constrained('research_sources')->nullOnDelete();
            $table->boolean('is_confirmed_by_owner')->default(false);
            $table->timestamps();
        });

        Schema::create('fact_conflicts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->string('field_name'); // e.g. 'phone'
            $table->text('value_a');
            $table->string('source_a_description');
            $table->text('value_b');
            $table->string('source_b_description');
            $table->string('resolution_status')->default('pending'); // pending, resolved
            $table->text('resolved_value')->nullable();
            $table->timestamps();
        });

        Schema::create('clarification_questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->string('category'); // identity, contact, services, pricing
            $table->text('question');
            $table->json('options')->nullable();
            $table->text('owner_answer')->nullable();
            $table->boolean('is_answered')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('clarification_questions');
        Schema::dropIfExists('fact_conflicts');
        Schema::dropIfExists('business_facts');
        Schema::dropIfExists('research_sources');
    }
};
