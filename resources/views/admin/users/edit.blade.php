@extends('layouts.admin')

@section('admin_title', 'Editar usuario')

@section('breadcrumb')
  @include('partials.siac.breadcrumb', ['crumbs' => ['Administración', 'Usuarios', 'Editar']])
@endsection

@section('admin_content')
  <h1 class="h3">Editar usuario</h1>
  <form method="post" action="{{ route('admin.users.update', $user) }}" class="card card-body">
    @csrf
    @method('put')
    @include('admin.users._form')
    <button type="submit" class="btn btn-primary">Guardar cambios</button>
    <a href="{{ route('admin.users.index') }}" class="btn btn-link">Cancelar</a>
  </form>
@endsection