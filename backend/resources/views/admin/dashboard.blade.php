<h3>Liste des Utilisateurs</h3>

<table border="1">
    <thead>
        <tr>
            <th>Nom</th>
            <th>Email</th>
            <th>Rôle</th>
        </tr>
    </thead>
    <tbody>
        @foreach($utilisateurs as $user)
            <tr>
                <td>{{ $user->name }}</td>
                <td>{{ $user->email }}</td>
                <td>{{ $user->role->name ?? 'Aucun rôle' }}</td>
            </tr>
        @endforeach
    </tbody>
</table>