<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('businesses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('category');
            $table->string('city');
            $table->text('address')->nullable();
            $table->text('description')->nullable();
            $table->string('phone')->nullable();
            $table->string('email')->nullable();
            $table->string('website_url')->nullable();
            $table->string('google_business_url')->nullable();
            $table->string('status')->default('draft'); // draft, researching, researched, generating, ready
            $table->json('opening_hours')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['user_id', 'status']);
        });

        Schema::create('business_social_links', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->string('platform'); // instagram, facebook, linkedin, twitter, etc.
            $table->string('url');
            $table->boolean('is_accessible')->default(true);
            $table->timestamps();
        });

        Schema::create('uploaded_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->string('original_filename');
            $table->string('stored_path');
            $table->string('mime_type');
            $table->unsignedBigInteger('file_size');
            $table->string('document_type')->default('general'); // price_list, menu, catalog, photo, etc.
            $table->string('extraction_status')->default('pending'); // pending, processing, completed, failed
            $table->text('error_message')->nullable();
            $table->timestamps();
        });

        Schema::create('extracted_documents', function (Blueprint $table) {
            $table->id();
            $table->foreignId('uploaded_document_id')->constrained()->cascadeOnDelete();
            $table->foreignId('business_id')->constrained()->cascadeOnDelete();
            $table->longText('raw_text')->nullable();
            $table->json('extracted_entities')->nullable(); // products, prices, hours, services, etc.
            $table->integer('page_count')->default(1);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('extracted_documents');
        Schema::dropIfExists('uploaded_documents');
        Schema::dropIfExists('business_social_links');
        Schema::dropIfExists('businesses');
    }
};
