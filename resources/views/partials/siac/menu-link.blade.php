@php
  if (($item['route'] ?? null) === 'siac.home') {
    $href = '/';
  } elseif (isset($item['route'])) {
    $href = isset($item['params']) ? route($item['route'], $item['params']) : route($item['route']);
  } else {
    $href = '#';
  }
@endphp
<a href="{{ $href }}" class="dropdown-item" @if ($href === '#') aria-disabled="true" tabindex="-1" @endif>{{ $item['label'] }}</a>
