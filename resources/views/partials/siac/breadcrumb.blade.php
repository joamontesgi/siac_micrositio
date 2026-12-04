<div class="breadcrumb-class">
  Está en:
  <a href="/" title="Inicio">Inicio</a>
  @foreach ($crumbs as $crumb)
    /<span>{{ $crumb }}</span>
  @endforeach
</div>
