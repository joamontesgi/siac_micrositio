@extends('layouts.admin')

@section('admin_title', 'Usuarios')

@section('breadcrumb')
  @include('partials.siac.breadcrumb', ['crumbs' => ['Administración', 'Usuarios']])
@endsection

@section('admin_content')
  <div class="d-flex flex-wrap justify-content-between align-items-center mb-3">
    <h1 class="h3 mb-0">Usuarios del sistema</h1>
    <a href="{{ route('admin.users.create') }}" class="btn btn-primary">Nuevo usuario</a>
  </div>

  <form method="get" class="card card-body mb-3">
    <div class="form-row align-items-end">
      <div class="form-group col-md-10 mb-0">
        <label for="q">Buscar</label>
        <input type="search" class="form-control" id="q" name="q" value="{{ $filters['q'] ?? '' }}" placeholder="Nombre o correo">
      </div>
      <div class="form-group col-md-2 mb-0">
        <button type="submit" class="btn btn-secondary btn-block">Filtrar</button>
      </div>
    </div>
  </form>

  <div class="table-responsive">
    <table class="table table-striped table-bordered table-sm">
      <thead class="thead-dark">
        <tr>
          <th>Nombre</th>
          <th>Correo</th>
          <th>Registro</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        @forelse ($users as $item)
          <tr>
            <td>{{ $item->name }}</td>
            <td>{{ $item->email }}</td>
            <td>{{ $item->created_at?->format('d/m/Y') }}</td>
            <td class="text-nowrap">
              <a href="{{ route('admin.users.edit', $item) }}" class="btn btn-sm btn-outline-primary">Editar</a>
              @unless ($item->is(auth()->user()))
                <form method="post" action="{{ route('admin.users.destroy', $item) }}" class="d-inline" onsubmit="return confirm('¿Eliminar este usuario?');">
                  @csrf
                  @method('delete')
                  <button type="submit" class="btn btn-sm btn-outline-danger">Eliminar</button>
                </form>
              @endunless
            </td>
          </tr>
        @empty
          <tr>
            <td colspan="4" class="text-center text-muted">No hay usuarios registrados.</td>
          </tr>
        @endforelse
      </tbody>
    </table>
  </div>

  {{ $users->links() }}
@endsection