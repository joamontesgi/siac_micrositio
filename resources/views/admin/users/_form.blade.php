@php $u = $user; @endphp
<div class="form-group">
  <label for="name">Nombre</label>
  <input type="text" class="form-control" id="name" name="name" value="{{ old('name', $u->name) }}" required maxlength="255">
</div>
<div class="form-group">
  <label for="email">Correo electrónico</label>
  <input type="email" class="form-control" id="email" name="email" value="{{ old('email', $u->email) }}" required maxlength="255" autocomplete="username">
</div>
<div class="form-group">
  <label for="password">Contraseña @if ($u->exists)<span class="text-muted small">(dejar en blanco para no cambiar)</span>@endif</label>
  <input type="password" class="form-control" id="password" name="password" @unless($u->exists) required @endunless minlength="8" autocomplete="new-password">
</div>
<div class="form-group">
  <label for="password_confirmation">Confirmar contraseña</label>
  <input type="password" class="form-control" id="password_confirmation" name="password_confirmation" @unless($u->exists) required @endunless minlength="8" autocomplete="new-password">
</div>