<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class SaveStoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    // ownership is checked by the Policy

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:150'],
            'subtitle' => ['nullable', 'string', 'max:200'],
            'cover_image' => ['nullable', 'url', 'max:500'],
            'content' => ['required_if:status,published,scheduled', 'nullable', 'string', 'max:500000'],
            'status' => ['required', 'in:draft,published,scheduled'],
            'access' => ['required', 'in:free,member'],
            // the author’s paywall toggle 
            'publish_at' => ['required_if:status,scheduled', 'nullable', 'date', 'after:now'],
            'tags' => ['nullable', 'array', 'max:5'],
            'tags.*' => ['string', 'max:30'],
        ];
    }
}
