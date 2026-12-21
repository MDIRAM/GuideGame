<?php
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
return new class extends Migration {
    public function up(): void {
        Schema::create('submissions',function(Blueprint $t){
            $t->id();
            $t->string('type');
            $t->string('path');
            $t->text('message');
            $t->boolean('resolved')->default(false);
            $t->timestamps();
        });
    }
    public function down(): void { Schema::dropIfExists('submissions'); }
};
