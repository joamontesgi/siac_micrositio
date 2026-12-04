@extends('layouts.admin')

@section('admin_title', 'Nuevo usuario')

@section('breadcrumb')
  @include('partials.siac.breadcrumb', ['crumbs' => ['Administración', 'Usuarios', 'Nuevo']])
@endsection

@section('admin_content')
  <h1 class="h3">Nuevo usuario</h1>
  <form method="post" action="{{ route('admin.users.store') }}" class="card card-body">
    @csrf
    @include('admin.users._form')
    <button type="submit" class="btn btn-primary">Crear usuario</button>
    <a href="{{ route('admin.users.index') }}" class="btn btn-link">Cancelar</a>
  </form>
@endsection