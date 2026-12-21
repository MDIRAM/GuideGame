<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', fn (Blueprint $table) => $table->boolean('is_admin')->default(false));
        Schema::create('guides', function (Blueprint $table) {
            $table->id();
            $table->string('source')->unique();
            $table->string('game');
            $table->string('chapter');
            $table->string('title');
            $table->string('kind');
            $table->json('content');
            $table->boolean('edited')->default(false);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guides');
        Schema::table('users', fn (Blueprint $table) => $table->dropColumn('is_admin'));
    }
};
