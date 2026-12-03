<?php

namespace App\Services;

class ReadTimeCalculator
{

    private const WORDS_PER_MINUTE = 238;

    public function minutes(?string $html): int
    {
        $html = (string) $html;
        $imageCount = preg_match_all('/<img\b/i', $html);
        // Replace tags with spaces first so '</p><p>' does not glue two words together. 
        $text = trim(html_entity_decode(preg_replace('/<[^>]+>/', ' ', $html)));
        $words = $text === '' ? 0 : count(preg_split('/\s+/u', $text, -1, PREG_SPLIT_NO_EMPTY));
        $seconds = ($words / self::WORDS_PER_MINUTE) * 60;
        for ($i = 0; $i < $imageCount; $i++) {
            $seconds += max(12 - $i, 3);
        }
        return max(1, (int) ceil($seconds / 60)); // never show 0 min read 
    }
}
